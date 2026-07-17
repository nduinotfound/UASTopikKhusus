# 🐳 Deployment Diagrams

This document illustrates the physical deployment topology, container organization, network bindings, and port mapping configuration used in SmartLearn.

---

## 🏗️ Production Deployment Topology

The entire system is orchestrated via **Docker Compose**, separating the services into a public-facing network and a secure back-channel database/broker network.

```mermaid
graph TD
    %% Internet Access
    Internet([Public Internet])

    subgraph Host [Local Host / VM Server]
        subgraph WebNetwork [frontend-net Bridge Network]
            FE[Next.js Frontend Container :3000]
            GW[API Gateway Container :4000]
        end

        subgraph BackNetwork [backend-net Internal Network]
            Auth[Auth Service Container :4001]
            User[User Service Container :4002]
            Course[Course Service Container :4003]
            Enroll[Enrollment Service Container :4004]
            Assess[Assessment Service Container :4005]
            Pay[Payment Service Container :4006]
            Cert[Certificate Service Container :4007]
            Notif[Notification Service Container :4008]
            Anlt[Analytics Service Container :4009]

            MQ[RabbitMQ Broker Container :5672 / :15672]
            Redis[Redis Container :6379 / :8081]
            DB[(PostgreSQL Database Cluster :5432)]
        end
    end

    %% Routing links
    Internet -->|Port 3000| FE
    Internet -->|Port 4000| GW
    Internet -->|Port 15672| MQ
    Internet -->|Port 8081| Redis

    GW --> Auth
    GW --> User
    GW --> Course
    GW --> Enroll
    GW --> Assess
    GW --> Pay
    GW --> Cert
    GW --> Notif
    GW --> Anlt

    %% Backplane links
    Auth & User & Course & Enroll & Assess & Pay & Cert & Notif & Anlt --> MQ
    Auth & Course & Assess & Cert & Anlt --> Redis
    Auth & User & Course & Enroll & Assess & Pay & Cert & Notif & Anlt --> DB
```

---

## 🔌 Container Configuration Details

### 1. Port Allocations & Exposure

| Container Name | Service Internal Port | Host Exposed Port | Access Type |
|---|---|---|---|
| `smartlearn-frontend` | `3000` | `3000` | Public Web Traffic |
| `api-gateway` | `4000` | `4000` | Public API Proxy |
| `auth-service` | `4001` | `4001` | Internal Proxy Only |
| `user-service` | `4002` | `4002` | Internal Proxy Only |
| `course-service` | `4003` | `4003` | Internal Proxy Only |
| `enrollment-service` | `4004` | `4004` | Internal Proxy Only |
| `assessment-service` | `4005` | `4005` | Internal Proxy Only |
| `payment-service` | `4006` | `4006` | Internal Proxy Only |
| `certificate-service` | `4007` | `4007` | Internal Proxy Only |
| `notification-service` | `4008` | `4008` | Internal Proxy Only |
| `analytics-service` | `4009` | `4009` | Internal Proxy Only |
| `rabbitmq` | `5672`, `15672` | `15672` (Admin Portal) | Public Admin Only |
| `redis` | `6379` | None (Internal Only) | Internal Only |
| `redis-commander` | `8081` | `8081` (Admin Portal) | Public Admin Only |
| `postgres` | `5432` | `5432` | Optional Dev Inspection |

### 📂 2. Data Volumes & Persistence

PostgreSQL data and RabbitMQ configuration queues are persistent on the host filesystem so data remains intact across container rebuilds:

- **PostgreSQL Data Volume**: `postgres_data` mapping to `/var/lib/postgresql/data` in the database container.
- **RabbitMQ Data Volume**: `rabbitmq_data` mapping to `/var/lib/rabbitmq` in the broker container.
- **Redis Cache State**: Configured in-memory but supports optional snapshot persistence.
