# 🗄️ Entity Relationship Diagram (ERD) & Database Schemas

Since SmartLearn follows a microservices pattern, each service owns its private database schemas to ensure decoupled services. Relational integrity across services is maintained through event-based consistency (e.g. referencing matching UUID primary keys from other databases).

---

## 🔐 1. Auth Service Database
Handles login security credentials, active tokens, and registration sessions.

```mermaid
erDiagram
    users {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar role
        boolean is_email_verified
        timestamp created_at
        timestamp updated_at
    }
    refresh_tokens {
        uuid id PK
        uuid user_id FK
        varchar token
        timestamp expires_at
        timestamp created_at
    }
    users ||--o{ refresh_tokens : has
```

---

## 👥 2. User Service Database
Stores detailed profile data for Learner and Instructor roles.

```mermaid
erDiagram
    profiles {
        uuid id PK "Matches Auth User ID"
        varchar first_name
        varchar last_name
        varchar avatar_url
        text bio
        varchar phone
        timestamp created_at
        timestamp updated_at
    }
```

---

## 📚 3. Course Service Database
Manages learning content including courses, modules, and lessons.

```mermaid
erDiagram
    courses {
        uuid id PK
        varchar title
        varchar slug UK
        text description
        varchar short_description
        uuid instructor_id
        varchar thumbnail
        varchar preview_video
        numeric price
        varchar currency
        varchar status
        varchar category
        varchar tags "array"
        varchar level
        varchar language
        varchar duration
        text requirements "array"
        text learning_outcomes "array"
        integer enrollment_count
        numeric rating
        integer review_count
        timestamp created_at
        timestamp updated_at
    }
    modules {
        uuid id PK
        uuid course_id FK
        varchar title
        text description
        integer order
    }
    lessons {
        uuid id PK
        uuid module_id FK
        varchar title
        text content
        varchar video_url
        varchar duration
        integer order
        boolean is_free
    }
    courses ||--o{ modules : contains
    modules ||--o{ lessons : contains
```

---

## 🎓 4. Enrollment Service Database
Tracks active enrollments and progress statuses.

```mermaid
erDiagram
    enrollments {
        uuid id PK
        uuid learner_id
        uuid course_id
        varchar status "pending | active | completed | cancelled"
        integer progress "percentage"
        varchar completed_lessons "array"
        timestamp enrolled_at
        timestamp completed_at
    }
```

---

## ✍️ 5. Assessment Service Database
Manages quiz templates, questions, and grades.

```mermaid
erDiagram
    assessments {
        uuid id PK
        uuid course_id
        varchar title
        varchar type "quiz | assignment"
        text description
        integer duration "minutes"
        integer passing_score
        timestamp created_at
    }
    questions {
        uuid id PK
        uuid assessment_id FK
        text text
        varchar type "multiple_choice | true_false | short_answer"
        varchar options "array"
        varchar correct_answer
        integer points
    }
    submissions {
        uuid id PK
        uuid assessment_id FK
        uuid learner_id
        jsonb answers
        integer score
        varchar status "submitted | grading | graded"
        timestamp submitted_at
        timestamp graded_at
    }
    assessments ||--o{ questions : contains
    assessments ||--o{ submissions : receives
```

---

## 💳 6. Payment Service Database
Tracks payment statuses, checkout values, and receipts.

```mermaid
erDiagram
    payments {
        uuid id PK
        uuid learner_id
        uuid course_id
        numeric amount
        varchar currency
        varchar status "pending | processing | success | failed | refunded"
        varchar payment_method "stripe | paypal"
        varchar transaction_id UK
        varchar stripe_payment_intent_id
        text failure_reason
        timestamp paid_at
        timestamp created_at
        timestamp updated_at
    }
```

---

## 🏆 7. Certificate Service Database
Maintains issued, valid certificates and status logs.

```mermaid
erDiagram
    certificates {
        uuid id PK
        uuid learner_id
        uuid course_id
        varchar course_title
        varchar learner_name
        varchar certificate_number UK
        timestamp issued_at
        varchar status "pending | issued | revoked"
        varchar grade
        integer score
    }
```

---

## 🔔 8. Notification Service Database
Keeps records of alert emails, contact requests, and push statuses.

```mermaid
erDiagram
    notifications {
        uuid id PK
        uuid recipient_id
        varchar type "email | in_app | push"
        varchar subject
        text message
        boolean is_read
        timestamp created_at
    }
    contact_messages {
        uuid id PK
        varchar name
        varchar email
        text message
        timestamp created_at
    }
```

---

## 📊 9. Analytics Service Database
Stores event stream telemetry logs and dashboard summaries.

```mermaid
erDiagram
    analytics_events {
        uuid id PK
        varchar event_type
        jsonb data
        timestamp timestamp
    }
```
