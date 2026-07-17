# 🔄 Sequence Diagrams

This document contains flow-based sequence diagrams outlining critical event-driven transactions inside the SmartLearn platform.

---

## 🔐 1. User Registration & Activation Flow

Shows how a user registers, triggering profile creation and a welcome notification via RabbitMQ.

```mermaid
sequenceDiagram
    autonumber
    actor Learner as Next.js Client
    participant GW as API Gateway
    participant Auth as Auth Service
    participant MQ as RabbitMQ Broker
    participant User as User Service
    participant Notif as Notification Service

    Learner->>GW: POST /api/auth/register
    GW->>Auth: Forward Registration Body
    Auth->>Auth: Validate & Hash Password
    Auth->>Auth: Create User Record (Pending)
    Auth->>MQ: Publish event "user.registered" {userId, email, name}
    Auth-->>GW: Return JWT Tokens + User Summary
    GW-->>Learner: Return Response (Registered)

    par MQ Event Consumers
        MQ->>User: Deliver event "user.registered"
        User->>User: Create blank profile entry for userId
    and
        MQ->>Notif: Deliver event "user.registered"
        Notif->>Notif: Send welcome email to user
    end
```

---

## 💳 2. Course Purchase, Payment, and Enrollment Flow

Detailed transaction sequence showing paid course enrollment activation.

```mermaid
sequenceDiagram
    autonumber
    actor Learner as Next.js Client
    participant GW as API Gateway
    participant Pay as Payment Service
    participant MQ as RabbitMQ Broker
    participant Enroll as Enrollment Service
    participant Notif as Notification Service

    Learner->>GW: POST /api/payments (Create Invoice)
    GW->>Pay: Forward invoice creation
    Pay->>Pay: Create pending invoice record
    Pay-->>Learner: Return pending invoice ID

    Learner->>GW: POST /api/payments/:id/process (Simulated checkout)
    GW->>Pay: Forward payment process request
    Pay->>Pay: Process checkout status successfully
    Pay->>MQ: Publish event "payment.success" {learnerId, courseId, amount}
    Pay-->>Learner: Return Payment Successful

    par MQ Event Consumers
        MQ->>Enroll: Deliver event "payment.success"
        Enroll->>Enroll: Create / Activate Course Enrollment record
    and
        MQ->>Notif: Deliver event "payment.success"
        Notif->>Notif: Send receipt and enrollment confirmation email
    end
```

---

## 🏆 3. Assessment Grading & Certificate Issuance Flow

Shows the event loop when a user completes a course assessment quiz, passing the grade requirements to trigger certificate issuance.

```mermaid
sequenceDiagram
    autonumber
    actor Learner as Next.js Client
    participant GW as API Gateway
    participant Assess as Assessment Service
    participant MQ as RabbitMQ Broker
    participant Enroll as Enrollment Service
    participant Cert as Certificate Service
    participant Notif as Notification Service
    participant Anlt as Analytics Service

    Learner->>GW: POST /api/assessments/:id/submit
    GW->>Assess: Forward quiz answers
    Assess->>Assess: Grade questions, compute final score
    Assess->>MQ: Publish event "quiz.graded" {learnerId, courseId, score, passed: true}
    Assess-->>Learner: Return Quiz Results (Score/Passed status)

    par MQ Event Consumers
        MQ->>Enroll: Deliver event "quiz.graded"
        Enroll->>Enroll: Update course progress to 100% (Completed)
    and
        MQ->>Cert: Deliver event "quiz.graded"
        Cert->>Cert: Check passing status
        Cert->>Cert: Generate unique certificate number & record entry
        Cert->>MQ: Publish event "certificate.issued" {certNumber, learnerName, courseTitle}
    and
        MQ->>Notif: Deliver event "quiz.graded"
        Notif->>Notif: Send quiz scorecard notification email
    end

    par MQ Event Consumers for Certificate
        MQ->>Notif: Deliver event "certificate.issued"
        Notif->>Notif: Send certificate download link email
    and
        MQ->>Anlt: Deliver event "certificate.issued"
        Anlt->>Anlt: Increment issued certificates counter in dashboards
    end
```
