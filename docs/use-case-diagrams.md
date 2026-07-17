# 🎭 Use Case Diagrams

This document illustrates the use cases associated with the three key roles on the SmartLearn platform: **Learner**, **Instructor**, and **Admin**.

---

## 👥 Use Case Relationships Map

```mermaid
graph TD
    %% Roles
    Learner[Learner]
    Instructor[Instructor]
    Admin[Admin]

    %% Learner Use Cases
    subgraph Learner Use Cases
        L1(Register & Login)
        L2(Browse & Filter Courses)
        L3(Purchase Course & Process Payment)
        L4(Track Progress / Watch Lessons)
        L5(Submit Quizzes / Assignments)
        L6(Print / Download Certificate)
        L7(Submit Contact Feedback)
    end

    %% Instructor Use Cases
    subgraph Instructor Use Cases
        I1(Manage Profile / Bio)
        I2(Create Course Catalog Entries)
        I3(Add Modules & Lessons)
        I4(Create Quizzes / Question Templates)
        I5(View Enrollment Analytics)
    end

    %% Admin Use Cases
    subgraph Admin Use Cases
        A1(Monitor Platform Events Telemetry)
        A2(View Overall Financial Analytics)
        A3(Revoke Certificate Credentials)
        A4(Manage User Accounts)
    end

    %% Links
    Learner --> L1
    Learner --> L2
    Learner --> L3
    Learner --> L4
    Learner --> L5
    Learner --> L6
    Learner --> L7

    Instructor --> L1
    Instructor --> I1
    Instructor --> I2
    Instructor --> I3
    Instructor --> I4
    Instructor --> I5

    Admin --> L1
    Admin --> A1
    Admin --> A2
    Admin --> A3
    Admin --> A4
```

---

## 📖 Detailed Use Cases Description

### 1. Learner Actor
* **Browse & Filter Courses**: View the course listings, search keywords, and filter by level (beginner, intermediate, advanced) or categories.
* **Process Payment**: Complete checkouts for paid courses by submitting payment invoices and receiving automatic event-activated access.
* **Submit Quizzes / Assessments**: Complete interactive multiple-choice questions within duration timers.
* **Verify Certificates**: Search any certificate verification number publicly to confirm validation status.

### 2. Instructor Actor
* **Course Curriculum Management**: Create structured courses containing modules and multimedia lessons (supporting text content and video URL parameters).
* **Assessments Design**: Configure quiz parameters including titles, durations, passing scores, and individual questions.
* **Student Tracking & Reports**: Check student enrollment counts and performance aggregations.

### 3. Admin Actor
* **System Event Monitoring**: View analytics dashboards showcasing system transactions, registrations, certifications, and real-time logs.
* **Platform Control**: Manage database records and revoke certificates if a violation occurs.
