from flask import Flask, Response
from kafka import KafkaConsumer as cons
import json

app = Flask(__name__,template_folder='templates')

def create_consumer():
    return cons('logs', bootstrap_servers=['kafka:9092'],auto_offset_reset='earliest',
                 enable_auto_commit=True,value_deserializer=lambda m: json.loads(m.decode('utf-8')))

@app.route('/start')
def start():

    return Response(consume_messages(),content_type='text/event-stream')

def consume_messages():
    consumer = create_consumer()
    for message in consumer:
        yield f"data: {message.value['msg']}\n\n"

if __name__ == '__main__':
    app.run(host='0.0.0.0',debug=True)
