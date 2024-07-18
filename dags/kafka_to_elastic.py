from datetime import datetime
from airflow import DAG
from airflow.providers.apache.kafka.sensors.kafka import AwaitMessageSensor
from elasticsearch import Elasticsearch
import json
import os
import time

class ElasticSearchSingleton:
    _instance = None

    def __new__(cls, *args, **kwargs):
        if not cls._instance:
            cls._instance = super(ElasticSearchSingleton, cls).__new__(cls, *args, **kwargs)
            cls._instance.connection = cls._create_elastic_connection()
        return cls._instance

    @staticmethod
    def _create_elastic_connection():
        try:
            es = Elasticsearch(
                [os.environ.get('ELASTIC_CONN')],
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
            print("Error in Elasticsearch connection: " + str(e))
            return None

def consume(message):
    try:
        es_singleton = ElasticSearchSingleton()
        es_hook = es_singleton.connection
        if es_hook is None:
            print("Elasticsearch connection is not established.")
            return

        message_details = json.loads(message.value())
        msg = message_details['message'].split(',')
        log_time = msg[0].replace(" ", "T")
        msg = msg[1]
        log_source = message_details['fields']['log_source']
        doc = {
            'log_time': log_time,
            'message': msg,
            'log_source': log_source
        }
        print(f"Message details: {message_details}")

        ret = es_hook.index(index="logs", document=doc)
        print(f'Result: {ret}')
    except Exception as e:
        print("Error consuming message: " + str(e))

with DAG(
    start_date=datetime(2024, 7, 11),
    dag_id='kafka_dag',
    schedule="@continuous",
    max_active_runs=1,
    catchup=False,
    render_template_as_native_obj=True,
    is_paused_upon_creation=False
) as dag:
    consume_task = AwaitMessageSensor(
        task_id="consume_kafka",
        kafka_config_id="kafka_default",
        topics=["logs"],
        apply_function="kafka_to_elastic.consume",
        poll_interval=1,
        poll_timeout=5,
    )

    consume_task
