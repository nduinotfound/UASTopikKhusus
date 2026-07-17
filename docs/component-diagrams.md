# 📦 Component Diagrams

This document illustrates the internal component boundaries, dependency layers, and interfaces connecting the microservices.

---

## 🏛️ SmartLearn Platform Component Map

Shows the logical boundaries and interaction dependencies between the frontend, API Gateway, core microservices, databases, caching layers, and messaging broker.

```mermaid
graph LR
    subgraph ClientLayer [Client Presentation Layer]
        FE[Next.js SPA Component]
    end

    subgraph GatewayLayer [API Gateway Layer]
        GW[API Gateway Component]
        AuthGuard[JWT Auth Guard]
        Proxy[Proxy Routing Module]
        
        GW --> AuthGuard
        GW --> Proxy
    end

    subgraph ServiceLayer [Business Microservices Layer]
        AuthSvc[Auth Service Component]
        UserSvc[User Service Component]
        CrsSvc[Course Service Component]
        EnrollSvc[Enrollment Service Component]
        AssessSvc[Assessment Service Component]
        PaySvc[Payment Service Component]
        CertSvc[Certificate Service Component]
        NotifSvc[Notification Service Component]
        AnltSvc[Analytics Service Component]
    end

    subgraph StorageLayer [Persistence & Caching Layer]
        DB[(PostgreSQL Clusters)]
        RedisCache[(Redis In-Memory cache)]
    end

    subgraph MessageLayer [Messaging Broker Layer]
        RMQ[RabbitMQ Event Bus]
    end

    %% Interactions
    FE -->|HTTP/REST| GW
    Proxy -->|Local TCP Forward| ServiceLayer
    
    %% Storage links
    ServiceLayer -->|SQL Query| DB
    AuthSvc & CrsSvc & AssessSvc & CertSvc & AnltSvc -->|Key/Value TCP| RedisCache

    %% Broker links
    ServiceLayer -->|AMQP Pub/Sub| RMQ
```

---

## 🔧 Internal NestJS Microservice Component Model

Each individual microservice is structured internally into modular layers to isolate controller routing, business logic, entities, database access, and event queues:

```mermaid
graph TD
    subgraph MicroserviceInternal [Single Microservice Structure]
        Controller[Controller Layer <br> HTTP routing & DTO Validation]
        Service[Service Layer <br> Core Business Domain Logic]
        Repo[Repository Layer <br> Entity Database Query Abstractions]
        Entities[TypeORM Entities <br> Table Schema Definitions]
        MQHandler[RabbitMQ Service <br> Event Publishers & Listeners]
        
        Controller --> Service
        Service --> Repo
        Repo --> Entities
        Service --> MQHandler
    end

    %% External Interface Connections
    ClientInput((API Gateway HTTP Request)) --> Controller
    MQHandler <-->|AMQP| RabbitMQBroker((RabbitMQ Broker))
    Repo <-->|TCP| PostgresDB[(Postgres DB Instance)]
```
