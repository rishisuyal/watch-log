# Watch-Log
Watch Log is a comprehensive log management system designed to facilitate seamless log streaming, processing, and visualization. Built with a microservices architecture, it leverages Docker, Kafka, Flask, and Elasticsearch to deliver a robust solution for monitoring and managing application logs.

## Features
* **Real-time Log Streaming:** Stream logs from various sources using Filebeat and Kafka.

* **Scalable Architecture:** Built using Docker and * Docker Compose for easy deployment and scalability.

* **Elasticsearch Integration:** Store and analyze logs using Elasticsearch.

* **User-friendly Interface:** Access and manage logs via a Flask-based web application.

## Prerequisites
- Docker and Docker Compose installed on your system.

- Filebeat installed (from where you want to stream the logs) and configured to stream logs to Kafka.

## Getting Started
**Step 1:** Clone the Repository
```sh
git clone https://github.com/rishisuyal/watch-log.git
cd watch-log
sudo chmod -R 777 *
```

**Step 2:** Configure Environment Variables
Ensure that the KAFKA_ADVERTISED_LISTENERS and other necessary environment variables are correctly set in your Docker Compose file.

**Step 3:** Start the Services
Run the following command to build and start the Docker containers:

```sh
sudo docker compose --env-file .env up  --build -d
```
### Happy Logging!

## Architecture

```mermaid
graph TD;
    subgraph Filebeat Server
        A1[Log File] <--> | Reading logs | B1[Filebeat]
        
    end
    subgraph Filebeat Server
        A2[Log File] <--> | Reading logs | B2[Filebeat]
        
    end
    subgraph Filebeat Server
        A3[Log File] <--> | Reading logs | B3[Filebeat]
        
    end
    subgraph Watch-Log
        B1[Filebeat] --> |Sending Logs| C[Kafka Producer]
        B2[Filebeat] --> |Sending Logs| C[Kafka Producer]
        B3[Filebeat] --> |Sending Logs| C[Kafka Producer]
    C[Kafka Producer] <--> | Consuming Logs | D[Flask App]
    subgraph Flask App
       D[Flask App] 
    end
    C[Kafka Producer] <--> | Consuming Logs | E[Airflow]
    E[Airflow] --> | Saving Logs | F[Elastic Search]
    end
    D[Flask App] <--> | Streaming Live Logs/Old Logs| G[User]
    D[Flask App] --> | Fetching Old Logs| F[Elastic Search]

