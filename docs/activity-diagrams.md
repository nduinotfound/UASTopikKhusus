# 📋 Activity Diagrams

This document outlines flowcharts of the core business logic activities and decisions in the SmartLearn platform.

---

## 📚 1. Course Enrollment & Payment Workflow

Visualizes how learners enroll in courses, evaluating payment requirements.

```mermaid
flowchart TD
    Start([Learner clicks Enroll]) --> AuthCheck{Is Logged In?}
    
    AuthCheck -- No --> Login[Redirect to /login] --> LoginSuccess{Successful?}
    LoginSuccess -- Yes --> CourseCheck
    LoginSuccess -- No --> Stop([End Activity])
    
    AuthCheck -- Yes --> CourseCheck{Is Course Free?}
    
    CourseCheck -- Yes --> APIEnroll[Call API POST /enrollments]
    
    CourseCheck -- No --> APIInvoice[Call API POST /payments to create Invoice]
    APIInvoice --> ProcessPayment[Call API POST /payments/:id/process]
    ProcessPayment --> StripeSim{Simulated Checkout Success?}
    
    StripeSim -- Yes --> APIEnroll
    StripeSim -- No --> AlertFail[Display payment failure reason] --> Stop
    
    APIEnroll --> EnrollSuccess{Enrollment Success?}
    EnrollSuccess -- Yes --> LoadDashboard[Redirect to Learner Dashboard] --> Stop
    EnrollSuccess -- No --> AlertEnrollFail[Display enrollment failure reason] --> Stop
```

---

## ✍️ 2. Assessment Quiz Taking Workflow

Illustrates the state and decisions involved when a user starts and completes a quiz.

```mermaid
flowchart TD
    Start([Learner starts Quiz]) --> LoadQuiz[Fetch quiz questions via API]
    LoadQuiz --> CacheSession[Cache active quiz session & timer in Redis]
    CacheSession --> TimerRun[Quiz timer starts ticking]
    
    TimerRun --> AnswersInput[Learner inputs answers]
    AnswersInput --> TimerCheck{Has Time Expired?}
    
    TimerCheck -- Yes --> AutoSubmit[System triggers auto-submission] --> APISubmit
    TimerCheck -- No --> UserSubmit{User clicks Submit?}
    
    UserSubmit -- No --> TimerRun
    UserSubmit -- Yes --> APISubmit[Call API POST /assessments/:id/submit]
    
    APISubmit --> GradeEngine[Backend checks answers & calculates Score]
    GradeEngine --> PassCheck{Score >= Passing Score?}
    
    PassCheck -- Yes --> TriggerCompleted[Update Enrollment status to Completed]
    TriggerCompleted --> IssueCert[Trigger Certificate Issuance]
    IssueCert --> DisplaySuccess[Show Passed Screen with Certificate] --> Stop([End Activity])
    
    PassCheck -- No --> DisplayFail[Show Failed Screen & allow retry] --> Stop
```

---

## 🏆 3. Certificate Verification Process

Displays the logic path when verifying a certificate number.

```mermaid
flowchart TD
    Start([User inputs Certificate ID]) --> APIVerify[Call GET /certificates/verify/:id]
    APIVerify --> CacheCheck{Is Cert Code Cached in Redis?}
    
    CacheCheck -- Yes --> LoadCached[Retrieve metadata from Redis Cache]
    LoadCached --> DisplayValid[Show Green Credential Verified Screen] --> Stop([End Activity])
    
    CacheCheck -- No --> QueryDB{Does Code exist in DB?}
    
    QueryDB -- Yes --> CacheInfo[Save certificate verification in Redis Cache]
    CacheInfo --> DisplayValid
    
    QueryDB -- No --> DisplayInvalid[Show Red Invalid Certificate Alert] --> Stop
```
