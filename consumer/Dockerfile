FROM python:3.10-slim-buster
ENV PYTHONUNBUFFERED=1
WORKDIR /usr/app
RUN pip install kafka-python==2.0.2 elasticsearch==8.14.0
COPY ./consumer/consumer.py .
CMD ["python", "consumer.py"]
