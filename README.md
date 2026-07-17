# 🎓 SmartLearn - Smart Learning Management & Certification Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-red)](https://nestjs.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-blue)](https://docs.docker.com/compose/)

> A modern, microservice-based Learning Management System with course management, assessments, certifications, analytics, and payment processing.

---

## 📐 Architecture Overview

SmartLearn follows a **Microservice Architecture** with **Event-Driven Communication** using RabbitMQ as the message broker and Redis for caching and session management.

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Frontend (Next.js)                          │
│                    Port: 3000                                       │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      API Gateway (NestJS)                           │
│                    Port: 4000                                       │
└──────┬──────┬──────┬──────┬──────┬──────┬──────┬──────┬──────┬─────┘
       │      │      │      │      │      │      │      │      │
       ▼      ▼      ▼      ▼      ▼      ▼      ▼      ▼      ▼
  ┌────────┐┌────┐┌────┐┌──────┐┌──────┐┌──────┐┌──────┐┌────┐┌─────┐
  │  Auth  ││User││Crs ││Enrol ││Assmt ││Paymt ││Cert  ││Ntfy││Anlt │
  │ :4001  ││4002││4003││ 4004 ││ 4005 ││ 4006 ││ 4007 ││4008││4009 │
  └───┬────┘└──┬─┘└──┬─┘└──┬───┘└──┬───┘└──┬───┘└──┬───┘└──┬─┘└──┬──┘
      │        │     │     │       │       │       │       │     │
      ▼        ▼     ▼     ▼       ▼       ▼       ▼       ▼     ▼
  ┌──────────────────────────────────────────────────────────────────┐
  │                     PostgreSQL (per service)                     │
  └──────────────────────────────────────────────────────────────────┘
  ┌──────────────────────────────────────────────────────────────────┐
  │                   Redis (Cache & Sessions)                       │
  └──────────────────────────────────────────────────────────────────┘
  ┌──────────────────────────────────────────────────────────────────┐
  │               RabbitMQ (Event-Driven Messaging)                  │
  └──────────────────────────────────────────────────────────────────┘
```

---

## 🏗️ Microservices

| Service | Port | Description |
|---------|------|-------------|
| **API Gateway** | 4000 | Routes requests, rate limiting, authentication middleware |
| **Auth Service** | 4001 | JWT authentication, refresh tokens, OTP, RBAC |
| **User Service** | 4002 | Learner & Instructor profiles, account management |
| **Course Service** | 4003 | Course catalog, modules, lessons management |
| **Enrollment Service** | 4004 | Course enrollment, progress tracking |
| **Assessment Service** | 4005 | Quizzes, assignments, grading |
| **Payment Service** | 4006 | Course purchases, payment processing |
| **Certificate Service** | 4007 | Certificate generation & verification |
| **Notification Service** | 4008 | Email notifications, in-app alerts |
| **Analytics Service** | 4009 | Learner progress, course performance dashboards |

---

## 🔄 Redis Implementation

Redis is used across the platform for:

| Use Case | Service | Purpose |
|----------|---------|---------|
| **Session Storage** | Auth Service | Store active user sessions |
| **Login Cache** | Auth Service | Cache user credentials for fast lookup |
| **OTP Verification** | Auth Service | Store time-limited OTP codes |
| **Rate Limiting** | API Gateway | Throttle API requests per user/IP |
| **Course Catalog Cache** | Course Service | Cache popular course listings |
| **Dashboard Cache** | Analytics Service | Cache dashboard aggregations |
| **Popular Course Cache** | Course Service | Cache trending/popular courses |
| **Quiz Session Cache** | Assessment Service | Active quiz attempt state & timer |
| **Certificate Verification** | Certificate Service | Cache certificate verification results |

---

## 🐰 RabbitMQ Events

| Event | Producer | Consumer(s) |
|-------|----------|-------------|
| `user.registered` | Auth Service | User Service, Notification Service |
| `course.created` | Course Service | Analytics Service, Notification Service |
| `learner.enrolled` | Enrollment Service | Course Service, Analytics Service, Notification |
| `payment.success` | Payment Service | Enrollment Service, Notification Service |
| `payment.failed` | Payment Service | Notification Service |
| `assignment.submitted` | Assessment Service | Notification Service, Analytics Service |
| `quiz.graded` | Assessment Service | Enrollment Service, Certificate Service, Notification |
| `certificate.issued` | Certificate Service | Notification Service, Analytics Service |
| `email.sent` | Notification Service | Analytics Service |
| `analytics.updated` | Analytics Service | — |

---

## 🔐 Authentication & RBAC

- **JWT** with access & refresh tokens
- Three roles: **Admin**, **Instructor**, **Learner**
- Role-based guards on all protected endpoints

---

## 📁 Folder Structure

```
smartlearn/
├── docker-compose.yml
├── .env.example
├── README.md
├── docs/
│   ├── architecture.md
│   ├── erd.md
│   ├── api-specification.md
│   ├── sequence-diagrams.md
│   ├── activity-diagrams.md
│   ├── use-case-diagrams.md
│   ├── class-diagrams.md
│   ├── deployment-diagrams.md
│   └── component-diagrams.md
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── lib/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── styles/
│   └── public/
├── services/
│   ├── api-gateway/
│   ├── auth-service/
│   ├── user-service/
│   ├── course-service/
│   ├── enrollment-service/
│   ├── assessment-service/
│   ├── payment-service/
│   ├── certificate-service/
│   ├── notification-service/
│   └── analytics-service/
└── shared/
    ├── constants/
    ├── interfaces/
    ├── events/
    └── utils/
```

---

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+
- npm or yarn

### 1. Clone the repository

```bash
git clone https://github.com/your-username/smartlearn.git
cd smartlearn
```

### 2. Set up environment variables

```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Start with Docker Compose

```bash
# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### 4. Access the application

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| API Gateway | http://localhost:4000 |
| API Docs (Swagger) | http://localhost:4000/api/docs |
| RabbitMQ Management | http://localhost:15672 |
| Redis Commander | http://localhost:8081 |

### 5. Default Credentials

| Service | Username | Password |
|---------|----------|----------|
| RabbitMQ | `smartlearn` | `smartlearn_pass` |
| PostgreSQL | `smartlearn` | `smartlearn_pass` |
| Admin Account | `admin@smartlearn.com` | `Admin@123` |

---

## 🐳 Docker Commands

```bash
# Build all services
docker-compose build

# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# Rebuild and start
docker-compose up -d --build

# View logs for a specific service
docker-compose logs -f auth-service

# Scale a service
docker-compose up -d --scale notification-service=3

# Remove volumes (reset databases)
docker-compose down -v
```

---

## 🌍 Environment Variables

See [.env.example](.env.example) for all available configuration options.

Key variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `JWT_SECRET` | Secret key for JWT signing | `change-me-in-production` |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens | `change-me-refresh` |
| `POSTGRES_USER` | PostgreSQL username | `smartlearn` |
| `POSTGRES_PASSWORD` | PostgreSQL password | `smartlearn_pass` |
| `REDIS_HOST` | Redis hostname | `redis` |
| `RABBITMQ_URL` | RabbitMQ connection URL | `amqp://smartlearn:smartlearn_pass@rabbitmq:5672` |

---

## 📊 Deployment Guide

### Production Deployment

1. **Set production environment variables** with strong secrets
2. **Use Docker Compose** for orchestrated deployment
3. **Configure TLS/SSL** on the API Gateway
4. **Set up monitoring** with Prometheus/Grafana (optional)
5. **Configure backup** for PostgreSQL databases
6. **Set up CI/CD** pipeline with GitHub Actions

### Cloud Deployment

This project is ready for deployment on:
- **AWS** (ECS/EKS + RDS + ElastiCache + AmazonMQ)
- **GCP** (GKE + Cloud SQL + Memorystore + Cloud Pub/Sub)
- **Azure** (AKS + Azure Database + Azure Cache + Service Bus)

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👩‍💻 Author

**Aulia Randu Arini** - 2311081007 - RPL 3C Semester 6

Politeknik Negeri Padang - Topik Khusus

---

*Built with ❤️ using NestJS, Next.js, PostgreSQL, Redis, and RabbitMQ*
