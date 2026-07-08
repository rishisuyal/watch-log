from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from kafka import KafkaConsumer as cons
from elasticsearch import Elasticsearch
import asyncio
import json
import os
import time
import uvicorn

app = FastAPI(title="Watch-Log API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

PAGE_SIZE = 100

def create_elastic_connection():
    try:
        es = Elasticsearch(
            [os.getenv('ELASTIC_CONN')],
            verify_certs=False,
            ssl_show_warn=False,
            request_timeout=30
        )
        while not es.ping():
            time.sleep(5)
            print("Ping Failed")
        else:
            print("Connected to Elasticsearch")
            return es
    except Exception as e:
        print("error in elastic connection : " + str(e))


es_hook = create_elastic_connection()

def create_consumer(retries=15):
    # 'latest' = live tail: each connection only gets events produced after it opens.
    # api_version is pinned: kafka-python's auto version-probe has a 2s timeout that
    # flakes (NoBrokersAvailable) when the broker is busy, e.g. right after a restart.
    for attempt in range(retries):
        try:
            return cons('logs', bootstrap_servers=['kafka:9092'],auto_offset_reset='latest',
                         enable_auto_commit=True,api_version=(2, 0, 2),
                         value_deserializer=lambda m: json.loads(m.decode('utf-8')))
        except Exception as e:
            print(f"kafka connect failed (attempt {attempt + 1}/{retries}): {e}")
            time.sleep(2)
    raise RuntimeError("kafka unreachable after retries")

class SearchRange(BaseModel):
    # "from" is a Python keyword — accept it via alias so the JSON body stays {"from": ..., "to": ...}
    from_: str = Field(alias="from")
    to: str
    # search_after cursor: the `sort` values of the previous page's last hit
    after: list | None = None
    # service filter: only these log_source values; None/empty = all services
    sources: list[str] | None = None

@app.get('/start')
def start():
    # legacy SSE endpoint — the frontend now uses /ws
    return StreamingResponse(consume_messages(), media_type='text/event-stream')

def consume_messages():
    consumer = create_consumer()
    try:
        for message in consumer:
            data = message.value
            msg_data = data['message'].split(',')
            data = {'log_time': msg_data[0],'message': msg_data[1],'log_source' : data['fields']['log_source']}
            yield f"data: {json.dumps(data)}\n\n"
    finally:
        consumer.close()

@app.get('/sources')
def sources():
    # distinct services from ES (terms aggregation on the keyword field) — the
    # dashboard's source list must not depend on what's in the live buffer,
    # otherwise quiet services disappear
    try:
        res = es_hook.search(index='logs', body={
            "size": 0,
            "aggs": {"sources": {"terms": {"field": "log_source.keyword", "size": 100}}}
        })
        buckets = res['aggregations']['sources']['buckets']
        return {"sources": [{"name": b['key'], "count": b['doc_count']} for b in buckets]}
    except Exception as e:
        return {'msg': str(e)}

@app.post('/search')
def search(payload: SearchRange):
    try:
        filters = [{
            "range": {
                "log_time": {
                    "gte": payload.from_,
                    "lte": payload.to
                }
            }
        }]
        if payload.sources:
            # bool+terms = "log_source in [...]" — .keyword so ES matches whole values
            filters.append({"terms": {"log_source.keyword": payload.sources}})
        query = {
                "size": PAGE_SIZE,
                # _doc is the tiebreaker: many logs can share the same log_time second
                "sort": [{"log_time": "asc"}, {"_doc": "asc"}],
                "query": {"bool": {"filter": filters}}
                }
        if payload.after:
            query["search_after"] = payload.after
        data = es_hook.search(index='logs',body=query)
        hits = data['hits']['hits']
        return {
            "data": [{'log_time': h['_source']['log_time'], 'message': h['_source']['message'], 'log_source': h['_source']['log_source']}
                     for h in hits],
            # cursor for the next page; None = no more pages
            "next": hits[-1]['sort'] if len(hits) == PAGE_SIZE else None
        }
    except Exception as e:
        return {'msg' : str(e)}

@app.websocket('/ws')
async def live_logs(ws: WebSocket):
    await ws.accept()
    # filter: None = all services; a set = only those log_source values are sent
    state = {'paused': False, 'closed': False, 'filter': None}

    async def control():
        # FE control frames: 'pause'/'resume' text frames, and a JSON frame
        # {"filter": ["svc-a", ...] | null} for server-side source filtering
        try:
            while True:
                text = await ws.receive_text()
                if text == 'pause':
                    state['paused'] = True
                    print("ws: pause received -> will close kafka consumer")
                elif text == 'resume':
                    state['paused'] = False
                    print("ws: resume received -> will re-attach kafka consumer")
                elif text.startswith('{'):
                    try:
                        frame = json.loads(text)
                    except ValueError:
                        continue
                    if 'filter' in frame:
                        state['filter'] = set(frame['filter']) if frame['filter'] else None
                        print(f"ws: source filter -> {sorted(state['filter']) if state['filter'] else 'ALL'}")
        except Exception:
            state['closed'] = True

    ctrl = asyncio.create_task(control())
    loop = asyncio.get_event_loop()
    consumer = None
    try:
        while not state['closed']:
            if state['paused']:
                if consumer is not None:
                    c, consumer = consumer, None
                    await loop.run_in_executor(None, c.close)  # Kafka read truly stops
                    print("ws: kafka consumer CLOSED (paused)")
                await asyncio.sleep(0.2)
                continue
            if consumer is None:
                consumer = await loop.run_in_executor(None, create_consumer)
                print("ws: kafka consumer ATTACHED (live tail from latest)")
            records = await loop.run_in_executor(None, lambda: consumer.poll(timeout_ms=500))
            for msgs in records.values():
                for message in msgs:
                    data = message.value
                    source = data['fields']['log_source']
                    if state['filter'] is not None and source not in state['filter']:
                        continue  # server-side filter: unselected services never leave the server
                    parts = data['message'].split(',')
                    await ws.send_json({'log_time': parts[0], 'message': parts[1],
                                        'log_source': source})
    except (WebSocketDisconnect, RuntimeError):
        pass
    except Exception as e:
        # log it — a silent close here looks like "live tab is broken" on the FE
        print(f"ws stream error: {type(e).__name__}: {e}")
    finally:
        ctrl.cancel()
        if consumer is not None:
            consumer.close()

if __name__ == '__main__':
    uvicorn.run(app, host='0.0.0.0', port=5000)
