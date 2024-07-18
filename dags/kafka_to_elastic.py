from datetime import datetime
import uuid
from airflow import DAG
from airflow.providers.apache.kafka.sensors.kafka import AwaitMessageSensor
# from airflow.operators.trigger_dagrun import TriggerDagRunOperator
from airflow.providers.apache.kafka.operators.consume import ConsumeFromTopicOperator
from elasticsearch import Elasticsearch
# from airflow.providers.elasticsearch.hooks.elasticsearch import ElasticsearchPythonHook
import json


# def read_from_kafka(message):

#     print("consuming topics...")

#     message_details = json.loads(message.value())
#     # message_subject = message_details["subject"] 

#     print(f"message subject is: {message_details}")
#     # es_hosts = ["http://localhost:9200"]
#     es_hook = Elasticsearch("http://localhost:9200/")
#     ret = es_hook.index(index="test-index", document=message_details)
#     print(f'returned......',ret)


# with DAG(
#     start_date=datetime(2024, 7, 10),
#     dag_id='kafka_to_elastic',
#     schedule="* * * * *",
#     catchup=False,
#     render_template_as_native_obj=True
# ) as dag:
#     consume = ConsumeFromTopicOperator(
#         kafka_config_id="kafka_default",
#         task_id="consume_from_topic",
#         topics=["test"],
#         apply_function=read_from_kafka,
#         poll_timeout=20,
#         max_messages=200,
#         max_batch_size=200,
#     )
#     consume


# def send_to_elasticsearch(index_val,id_val,text_val):
#     es_hook = ElasticsearchPythonHook(hosts=["localhost:9200"]).get_conn()
#     doc = {
#     'author': 'vivek',
#     'text': text_val,
#     'timestamp': datetime.now(),
#     }
#     resp = es_hook.index(index=index_val, id=id_val, document=doc)
#     print(resp)

def consume(message):
    message_details = json.loads(message.value())

    print(f"message subject is: {message_details}")
    es_hook = Elasticsearch("http://elastic:9200/")
    ret = es_hook.index(index="test-index", document=message_details)
    print(f'returned......',ret)


# def event_triggered_function(event, **context):
#     print('djhaksjhdasjhfjshfsakjf',event)
#     TriggerDagRunOperator(
#         trigger_dag_id="first_dag",
#         task_id=f"triggered_downstream_dag_{uuid.uuid4()}",
#         wait_for_completion=True,  # wait for downstream DAG completion
#         poke_interval=5,
#     ).execute(context)
#     print('skkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk')

with DAG(
    start_date=datetime(2024, 7, 11),
    dag_id='kafka_dag',
    schedule="@continuous",
    max_active_runs=1,
    catchup=False,
    render_template_as_native_obj=True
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
