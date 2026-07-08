import json
import os
import time
from kafka import KafkaConsumer
from elasticsearch import Elasticsearch, helpers

INDEX = os.getenv('INDEX_NAME', 'logs')
BATCH = int(os.getenv('BATCH_SIZE', '500'))        # ek poll mein max messages
MAX_DOCS = int(os.getenv('MAX_DOCS', '5000'))      # is limit ke upar oldest logs trim
CLEANUP_EVERY_S = int(os.getenv('CLEANUP_EVERY_S', '60'))  # kitni der mein count check
CHUNK = 2000                                       # trim ek iteration mein max itne


def connect_es():
    es = Elasticsearch([os.getenv('ELASTIC_CONN', 'http://elastic:9200')],
                       verify_certs=False, ssl_show_warn=False, request_timeout=30)
    while not es.ping():
        print("ES ping failed, retrying...")
        time.sleep(5)
    print("connected to Elasticsearch")
    return es


def connect_kafka(retries=30):
    for attempt in range(retries):
        try:
            return KafkaConsumer(
                'logs',
                bootstrap_servers=[os.getenv('KAFKA_BOOTSTRAP', 'kafka:9092')],
                group_id=os.getenv('GROUP_ID', 'logs_1'),
                auto_offset_reset='earliest',
                enable_auto_commit=False,          # commit hum khud, per-batch
                api_version=(2, 0, 2),             # version-probe flakiness skip
                max_poll_records=BATCH,
                value_deserializer=lambda m: json.loads(m.decode('utf-8')))
        except Exception as e:
            print(f"kafka connect failed ({attempt + 1}/{retries}): {e}")
            time.sleep(2)
    raise RuntimeError("kafka unreachable")


def trim_index(es):
    # MAX_DOCS ke upar gaya toh oldest docs delete — chunks mein, taaki ES ka
    # 10k result window kabhi na lage
    count = es.count(index=INDEX)['count']
    if count <= MAX_DOCS:
        return
    print(f"cleanup: {count} docs > {MAX_DOCS}, trimming oldest")
    while count > MAX_DOCS:
        batch = min(count - MAX_DOCS, CHUNK)
        res = es.search(index=INDEX, body={
            "size": batch, "sort": [{"log_time": "asc"}, {"_doc": "asc"}],
            "_source": False, "query": {"match_all": {}}})
        hits = res['hits']['hits']
        if not hits:
            break
        cutoff = hits[-1]['sort'][0]
        r = es.delete_by_query(index=INDEX,
                               body={"query": {"range": {"log_time": {"lte": cutoff}}}},
                               refresh=True, conflicts='proceed')
        if r['deleted'] == 0:
            break
        count = es.count(index=INDEX)['count']
        print(f"cleanup: deleted {r['deleted']}, {count} remain")


es = connect_es()
consumer = connect_kafka()
print(f"consumer up: batch={BATCH}, index={INDEX}, cleanup at {MAX_DOCS} docs")

last_cleanup = 0.0
while True:
    records = consumer.poll(timeout_ms=1000, max_records=BATCH)   # bori bhar ke lao
    msgs = [m for batch in records.values() for m in batch]
    if msgs:
        actions = []
        for m in msgs:
            try:
                data = m.value
                parts = data['message'].split(',')
                actions.append({"_index": INDEX, "_source": {
                    "log_time": parts[0].replace(" ", "T"),
                    "message": parts[1],
                    "log_source": data['fields']['log_source']}})
            except Exception as e:
                print(f"skipping malformed message: {e}")
        if actions:
            helpers.bulk(es, actions)              # ek truck mein sab docs
        consumer.commit()                          # ek stamp per bori
        print(f"indexed {len(actions)} docs (batch of {len(msgs)})")
    if time.time() - last_cleanup > CLEANUP_EVERY_S:
        try:
            trim_index(es)
        except Exception as e:
            print(f"cleanup error (non-fatal): {e}")
        last_cleanup = time.time()
