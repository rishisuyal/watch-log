from flask import Flask, Response,request,jsonify
from kafka import KafkaConsumer as cons
from elasticsearch import Elasticsearch
from flask_cors import CORS
import json
import os
import time

app = Flask(__name__)
CORS(app)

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

def create_consumer():
    return cons('logs', bootstrap_servers=['kafka:9092'],auto_offset_reset='earliest',
                 enable_auto_commit=True,value_deserializer=lambda m: json.loads(m.decode('utf-8')))

@app.route('/start',methods=['GET'])
def start():
    return Response(consume_messages(),content_type='text/event-stream')

def consume_messages():
    consumer = create_consumer()
    for message in consumer:
        data = message.value
        msg_data = data['message'].split(',')
        data = {'log_time': msg_data[0],'message': msg_data[1],'log_source' : data['fields']['log_source']}
        yield f"data: {json.dumps(data)}\n\n"

@app.route('/search',methods=['POST'])
def search():
    try:
        payload = request.json
        query = {
                "query": {
                    "range":{
                        "log_time":{
                            "gte": payload.get('from'),
                            "lte": payload.get('to')
                        }
                    }
                }
                }
        data = es_hook.search(index='logs',body=query)
        return jsonify({"data":[{'log_time':i['_source']['log_time'],'message': i['_source']['message'],'log_source' : i['_source']['log_source']} 
                                for i in data['hits']['hits']]})
    except Exception as e:
        return jsonify({'msg' : str(e)})

if __name__ == '__main__':
    app.run(host='0.0.0.0',debug=True)