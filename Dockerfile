FROM apache/airflow:2.7.1-python3.8

USER root

RUN apt-get update && apt-get install -y gcc python3-dev openjdk-11-jdk && apt-get clean

ENV JAVA_HOME /usr/lib/jvm/java-11-openjdk-arm-64

USER airflow

RUN pip install --upgrade pip

RUN pip install apache-airflow apache-airflow-providers-apache-kafka==1.0.0 elasticsearch confluent-kafka==2.1.1