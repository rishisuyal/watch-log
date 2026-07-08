# Watch-Log
Watch Log is a comprehensive log management system designed to facilitate seamless log streaming, processing, and visualization. Built with a microservices architecture, it leverages Docker, Kafka, FastAPI, and Elasticsearch (this branch runs a lean, Airflow-free pipeline) to deliver a robust solution for monitoring and managing application logs.

## Features
* **Real-time Log Streaming:** Stream logs from various sources using Filebeat and Kafka.

* **Scalable Architecture:** Built using Docker and * Docker Compose for easy deployment and scalability.

* **Elasticsearch Integration:** Store and analyze logs using Elasticsearch.

* **User-friendly Interface:** React dashboard (live SSE feed + time-range search) backed by a FastAPI service.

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
docker compose --env-file .env up --build -d
```

**Step 4:** Open the apps

| What | URL |
|---|---|
| Dashboard (React frontend) | http://localhost:3000 |
| API (FastAPI) + docs | http://localhost:5001 · http://localhost:5001/docs |
| Elasticsearch | http://localhost:9400 |

## Streaming logs from a remote machine (Filebeat)

Filebeat runs on the **remote machine** whose logs you want to stream — it ships
log lines to this stack's Kafka. A ready-to-edit config lives at
[`filebeat/filebeat.example.yml`](filebeat/filebeat.example.yml).

**Before anything:** set `HOST_NAME` in `.env` (on the watch-log machine) to that
machine's LAN IP and restart the stack — Kafka advertises `HOST_NAME:9093` to
remote producers. Port `9093` must be reachable from the remote machine.

**Step 1:** Install Filebeat on the remote machine (7.17.x matches this stack's
Elasticsearch):

```sh
# Debian/Ubuntu
curl -L -O https://artifacts.elastic.co/downloads/beats/filebeat/filebeat-7.17.22-amd64.deb
sudo dpkg -i filebeat-7.17.22-amd64.deb

# RHEL/CentOS
curl -L -O https://artifacts.elastic.co/downloads/beats/filebeat/filebeat-7.17.22-x86_64.rpm
sudo rpm -vi filebeat-7.17.22-x86_64.rpm

# macOS
brew install filebeat
```

**Step 2:** Put this config at `/etc/filebeat/filebeat.yml` on the remote machine
(also available at [`filebeat/filebeat.example.yml`](filebeat/filebeat.example.yml))
and edit the three marked values:

```yaml
filebeat.inputs:
  - type: filestream                # works on Filebeat 7.14+ (old `log` input is removed in 9.x)
    id: my-service-logs
    enabled: true
    paths:
      - /var/log/myapp/*.log        # 1. your app's log files
    fields:
      log_source: my-service        # 2. source name shown in the dashboard

output.kafka:
  hosts: ["192.168.29.254:9093"]    # 3. watch-log host IP (.env HOST_NAME) + port 9093
  topic: "logs"
  partition.round_robin:
    reachable_only: true
  required_acks: 1
  compression: gzip
  max_message_bytes: 1000000
```

```sh
sudo cp filebeat/filebeat.example.yml /etc/filebeat/filebeat.yml
sudo nano /etc/filebeat/filebeat.yml
```

Log lines must start with a timestamp followed by a comma —
`YYYY-MM-DD HH:MM:SS,your message here` — the backend splits on the first comma.

**Step 3:** Test and start:

```sh
sudo filebeat test config          # config valid?
sudo filebeat test output          # Kafka reachable?
sudo systemctl enable --now filebeat   # start as a service (Linux)
# ya foreground mein debug ke liye: sudo filebeat -e
```

Naye events dashboard ke **Live** tab mein turant dikhenge; consumer service unhe
Elasticsearch mein save karti hai, toh **Search** tab mein bhi mil jayenge.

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
    C[Kafka Producer] <--> | Consuming Logs | D[FastAPI App]
    subgraph FastAPI App
       D[FastAPI App] 
    end
    C[Kafka Producer] <--> | Consuming Logs | E[Consumer Service]
    E[Consumer Service] --> | Bulk Indexing + Cleanup | F[Elastic Search]
    end
    D[FastAPI App] <--> | Streaming Live Logs/Old Logs| G[User]
    D[FastAPI App] --> | Fetching Old Logs| F[Elastic Search]

