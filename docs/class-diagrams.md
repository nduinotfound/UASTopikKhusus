# 👥 Class Diagrams

This document outlines the core domain entity classes, their properties, methods, and relationships in the SmartLearn codebase.

---

## 🏛️ Domain Entity Models Map

```mermaid
classDiagram
    class User {
        +String id
        +String email
        +String passwordHash
        +String role
        +Boolean isEmailVerified
        +Date createdAt
        +Date updatedAt
    }

    class RefreshToken {
        +String id
        +String userId
        +String token
        +Date expiresAt
        +Date createdAt
    }

    class Profile {
        +String id
        +String firstName
        +String lastName
        +String avatarUrl
        +String bio
        +String phone
        +Date createdAt
        +Date updatedAt
    }

    class Course {
        +String id
        +String title
        +String slug
        +String description
        +String shortDescription
        +String instructorId
        +String thumbnail
        +String previewVideo
        +Number price
        +String currency
        +String status
        +String category
        +String[] tags
        +String level
        +String language
        +String duration
        +String[] requirements
        +String[] learningOutcomes
        +Number enrollmentCount
        +Number rating
        +Number reviewCount
        +Date createdAt
        +Date updatedAt
    }

    class Module {
        +String id
        +String courseId
        +String title
        +String description
        +Number order
    }

    class Lesson {
        +String id
        +String moduleId
        +String title
        +String content
        +String videoUrl
        +String duration
        +Number order
        +Boolean isFree
    }

    class Enrollment {
        +String id
        +String learnerId
        +String courseId
        +String status
        +Number progress
        +String[] completedLessons
        +Date enrolledAt
        +Date completedAt
    }

    class Assessment {
        +String id
        +String courseId
        +String title
        +String type
        +String description
        +Number duration
        +Number passingScore
        +Date createdAt
    }

    class Question {
        +String id
        +String assessmentId
        +String text
        +String type
        +String[] options
        +String correctAnswer
        +Number points
    }

    class Submission {
        +String id
        +String assessmentId
        +String learnerId
        +Object answers
        +Number score
        +String status
        +Date submittedAt
        +Date gradedAt
    }

    class Payment {
        +String id
        +String learnerId
        +String courseId
        +Number amount
        +String currency
        +String status
        +String paymentMethod
        +String transactionId
        +String stripePaymentIntentId
        +String failureReason
        +Date paidAt
        +Date createdAt
        +Date updatedAt
    }

    class Certificate {
        +String id
        +String learnerId
        +String courseId
        +String courseTitle
        +String learnerName
        +String certificateNumber
        +Date issuedAt
        +String status
        +String grade
        +Number score
    }

    %% Relationships
    User "1" --o "*" RefreshToken : generates
    User "1" -- "1" Profile : has
    Course "1" --o "*" Module : has
    Module "1" --o "*" Lesson : contains
    Course "1" --o "*" Assessment : has
    Assessment "1" --o "*" Question : has
    Assessment "1" --o "*" Submission : receives
    User "1" --o "*" Enrollment : has
    Course "1" --o "*" Enrollment : registers
    User "1" --o "*" Payment : makes
    Course "1" --o "*" Payment : purchases
    User "1" --o "*" Certificate : earns
    Course "1" --o "*" Certificate : rewards
```
