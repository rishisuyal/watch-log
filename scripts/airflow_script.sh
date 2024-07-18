#!/usr/bin/env bash
airflow db migrate
airflow users create -r Admin -u admin -e admin@admin.com -f admin -l admin -p admin
airflow connections add 'kafka_conn' --conn-uri 'kafka:///?bootstrap.servers=kafka:9092&group.id=group_10&security.protocol=PLAINTEXT&auto.offset.reset=earliest'