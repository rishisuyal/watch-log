from datetime import datetime
from airflow import DAG
from airflow.operators.python import PythonOperator
from elasticsearch import Elasticsearch
import os

MAX_DOCS = 30000   # is limit ke upar jaate hi purane docs trim honge
CHUNK = 5000       # ek baar mein itne oldest docs ka cutoff nikaalte hai


def _connect():
    es = Elasticsearch(
        [os.environ.get('ELASTIC_CONN')],
        verify_certs=False,
        ssl_show_warn=False,
        request_timeout=30
    )
    if not es.ping():
        raise RuntimeError("Elasticsearch unreachable")
    return es


def trim_logs_index():
    es = _connect()
    count = es.count(index='logs')['count']
    print(f"logs index: {count} docs (limit {MAX_DOCS})")
    if count <= MAX_DOCS:
        print("under limit - nothing to clean")
        return

    deleted_total = 0
    # oldest docs ka log_time cutoff nikaalo, phir us cutoff tak delete_by_query -
    # chunks mein isliye taaki ES ka 10k result window kabhi na lage
    while count > MAX_DOCS:
        batch = min(count - MAX_DOCS, CHUNK)
        res = es.search(index='logs', body={
            "size": batch,
            "sort": [{"log_time": "asc"}, {"_doc": "asc"}],
            "_source": False,
            "query": {"match_all": {}}
        })
        hits = res['hits']['hits']
        if not hits:
            break
        cutoff = hits[-1]['sort'][0]  # epoch millis of the newest doc in this oldest-chunk
        r = es.delete_by_query(
            index='logs',
            body={"query": {"range": {"log_time": {"lte": cutoff}}}},
            refresh=True,
            conflicts='proceed'
        )
        deleted = r['deleted']
        deleted_total += deleted
        if deleted == 0:
            break  # safety: kuch delete nahi hua toh loop mat ghumao
        count = es.count(index='logs')['count']
        print(f"deleted {deleted} (total {deleted_total}), {count} docs remain")

    print(f"cleanup done: {deleted_total} deleted, {count} docs remain")


with DAG(
    dag_id='elastic_cleanup_dag',
    start_date=datetime(2024, 7, 11),
    schedule='*/15 * * * *',
    max_active_runs=1,
    catchup=False,
    is_paused_upon_creation=False
) as dag:
    PythonOperator(
        task_id='trim_logs_index',
        python_callable=trim_logs_index,
    )
