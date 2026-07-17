# 📐 SmartLearn System Architecture

SmartLearn is built using a modern, event-driven microservice architecture designed for high scalability, fault tolerance, and loose coupling.

---

## 🏗️ Architecture Overview

The system consists of a Next.js frontend, an API Gateway built with NestJS, and 9 backend microservices. Communication between microservices is managed asynchronously through **RabbitMQ** for event-driven workflows and **Redis** for distributed caching and state storage.

```mermaid
graph TD
    Client[Next.js Client] -->|HTTP / WebSocket| Gateway[API Gateway :4000]

    subgraph Microservices
        Auth[Auth Service :4001]
        User[User Service :4002]
        Course[Course Service :4003]
        Enroll[Enrollment Service :4004]
        Assess[Assessment Service :4005]
        Pay[Payment Service :4006]
        Cert[Certificate Service :4007]
        Notif[Notification Service :4008]
        Anlt[Analytics Service :4009]
    end

    Gateway --> Auth
    Gateway --> User
    Gateway --> Course
    Gateway --> Enroll
    Gateway --> Assess
    Gateway --> Pay
    Gateway --> Cert
    Gateway --> Notif
    Gateway --> Anlt

    subgraph Messaging & Caching
        Broker[RabbitMQ Broker]
        Cache[Redis Store]
    end

    Auth <-->|Events| Broker
    Course <-->|Events| Broker
    Enroll <-->|Events| Broker
    Assess <-->|Events| Broker
    Pay <-->|Events| Broker
    Cert <-->|Events| Broker
    Notif <-->|Events| Broker
    Anlt <-->|Events| Broker

    Auth <-->|Cache| Cache
    Course <-->|Cache| Cache
    Assess <-->|Cache| Cache
    Cert <-->|Cache| Cache
    Anlt <-->|Cache| Cache
```

---

## 🔌 API Gateway & Routing

The **API Gateway** acts as the single entry point for all client requests. It handles:
- **Rate Limiting**: Throttling requests per user/IP.
- **Routing**: Proxying requests to correct backend microservices based on request paths.
- **Authentication**: Validating JWT tokens at the gateway level before proxying request.

### Route Mappings

| Request Path | target Service | Port | Auth Guard |
|---|---|---|---|
| `/api/auth/*` | Auth Service | 4001 | Public / Local Guard |
| `/api/users/*` | User Service | 4002 | JWT Guard |
| `/api/courses/*` | Course Service | 4003 | Public (GET), JWT Guard (POST/PUT/DELETE) |
| `/api/enrollments/*` | Enrollment Service | 4004 | JWT Guard |
| `/api/assessments/*` | Assessment Service | 4005 | JWT Guard |
| `/api/payments/*` | Payment Service | 4006 | JWT Guard |
| `/api/certificates/*` | Certificate Service | 4007 | Public (verify), JWT Guard (management) |
| `/api/notifications/*` | Notification Service | 4008 | Public (contact), JWT Guard |
| `/api/analytics/*` | Analytics Service | 4009 | JWT Guard (Admin only) |

---

## 🐰 Event-Driven Communication (RabbitMQ)

Microservices communicate asynchronously via RabbitMQ. Events publish domain-specific status updates that allow other services to synchronize their databases without direct HTTP API requests.

### Event Topology & Subscriptions

| Event Name | Producer Service | Consumer Service(s) | Description / Trigger |
|---|---|---|---|
| `user.registered` | Auth Service | User Service, Notification Service | Sent after registration to create profile and send welcome email |
| `course.created` | Course Service | Analytics Service, Notification Service | Sent when instructor publishes a new course catalog entry |
| `learner.enrolled` | Enrollment Service | Course Service, Analytics Service, Notification | Triggers progress trackers and updates course enrollment counts |
| `payment.success` | Payment Service | Enrollment Service, Notification Service | Triggers course enrollment activation and success notifications |
| `payment.failed` | Payment Service | Notification Service | Sends email alerting the user to failed transaction |
| `assignment.submitted` | Assessment Service | Notification Service, Analytics Service | Alerts instructors and records analytics updates |
| `quiz.graded` | Assessment Service | Enrollment Service, Certificate Service, Notification | Updates user score, triggers certificate checks and updates email |
| `certificate.issued` | Certificate Service | Notification Service, Analytics Service | Alerts user with credential verification link |
| `email.sent` | Notification Service | Analytics Service | Logs sent notifications for reporting |

---

## ⚡ Caching Strategy (Redis)

Redis is deployed as an in-memory database to lower database queries and speed up common operations.

| Service | Key Pattern | TTL | Usage Description |
|---|---|---|---|
| **Auth Service** | `session:userID` | 24 Hours | Manages user session state and refresh tokens |
| **Auth Service** | `otp:email` | 5 Minutes | Temporary storage for verifying registration OTPs |
| **Gateway** | `ratelimit:ip` | 1 Minute | Stores request rate limiting logs |
| **Course Service** | `course:catalog` | 1 Hour | Caches popular and trending course query arrays |
| **Assessment Service** | `quiz:session:sessionID` | Quiz Duration | Manages state and countdown timers for active quizzes |
| **Certificate Service**| `cert:verify:code` | 24 Hours | Caches search queries for valid certificates |

---

## 🛠️ Technology Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, React, Vanilla CSS.
- **Backend Services**: NestJS, TypeScript, TypeORM.
- **Databases**: PostgreSQL (Isolated instance per microservice to preserve boundary schema separation).
- **Caching**: Redis.
- **Message Broker**: RabbitMQ.
- **Deployment**: Docker & Docker Compose.
