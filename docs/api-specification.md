# 📖 API Specification

This document details the HTTP endpoints exposed by the API Gateway (`http://localhost:4000`) and forwarded to the backend microservices.

All requests require the `Content-Type: application/json` header. Protected endpoints require the `Authorization: Bearer <JWT_TOKEN>` header.

---

## 🔐 1. Auth Service (`/api/auth`)

### Register User
* **Method**: `POST`
* **Path**: `/api/auth/register`
* **Authentication**: None
* **Request Body**:
  ```json
  {
    "email": "learner@smartlearn.com",
    "password": "Password@123",
    "firstName": "John",
    "lastName": "Doe",
    "role": "learner"
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "accessToken": "eyJhbG...",
    "refreshToken": "eyJhbG...",
    "user": {
      "id": "u-uuid-1",
      "email": "learner@smartlearn.com",
      "role": "learner",
      "firstName": "John",
      "lastName": "Doe"
    }
  }
  ```

### Login User
* **Method**: `POST`
* **Path**: `/api/auth/login`
* **Authentication**: None
* **Request Body**:
  ```json
  {
    "email": "learner@smartlearn.com",
    "password": "Password@123"
  }
  ```
* **Success Response (200 OK)**: (Same structure as Register response)

### Refresh Tokens
* **Method**: `POST`
* **Path**: `/api/auth/refresh`
* **Authentication**: None
* **Request Body**:
  ```json
  {
    "refreshToken": "eyJhbG..."
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "accessToken": "eyJhbG-new...",
    "refreshToken": "eyJhbG-new..."
  }
  ```

---

## 👥 2. User Service (`/api/users`)

### Get Current User Profile
* **Method**: `GET`
* **Path**: `/api/users/profile`
* **Authentication**: JWT Required
* **Success Response (200 OK)**:
  ```json
  {
    "id": "u-uuid-1",
    "email": "learner@smartlearn.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "learner",
    "avatar": "https://avatar-url...",
    "bio": "Enthusiastic developer",
    "phone": "+1234567890",
    "createdAt": "2026-07-17T01:00:00Z",
    "updatedAt": "2026-07-17T01:00:00Z"
  }
  ```

---

## 📚 3. Course Service (`/api/courses`)

### Get Courses Catalog (Paginated)
* **Method**: `GET`
* **Path**: `/api/courses`
* **Authentication**: None
* **Query Parameters**:
  - `page` (optional, default: `1`)
  - `limit` (optional, default: `10`)
  - `search` (optional)
  - `level` (optional)
  - `category` (optional)
* **Success Response (200 OK)**:
  ```json
  {
    "data": [
      {
        "id": "c-uuid-1",
        "title": "Intro to Web Design",
        "slug": "intro-to-web-design",
        "description": "Learn HTML, CSS, and JS",
        "price": 0,
        "currency": "USD",
        "level": "beginner",
        "enrollmentCount": 42,
        "rating": 4.5,
        "reviewCount": 8
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
  ```

### Get Course Details by ID
* **Method**: `GET`
* **Path**: `/api/courses/:id`
* **Authentication**: None
* **Success Response (200 OK)**:
  ```json
  {
    "id": "c-uuid-1",
    "title": "Intro to Web Design",
    "description": "Learn HTML, CSS, and JS",
    "price": 0,
    "currency": "USD",
    "level": "beginner",
    "enrollmentCount": 42,
    "rating": 4.5,
    "modules": [
      {
        "id": "m-uuid-1",
        "title": "Module 1: Getting Started",
        "order": 1,
        "lessons": [
          {
            "id": "l-uuid-1",
            "title": "Introduction Lesson",
            "videoUrl": "https://video.url/1",
            "duration": "10:00",
            "order": 1,
            "isFree": true
          }
        ]
      }
    ]
  }
  ```

---

## 🎓 4. Enrollment Service (`/api/enrollments`)

### Enroll in Course
* **Method**: `POST`
* **Path**: `/api/enrollments`
* **Authentication**: JWT Required
* **Request Body**:
  ```json
  {
    "courseId": "c-uuid-1"
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "id": "e-uuid-1",
    "learnerId": "u-uuid-1",
    "courseId": "c-uuid-1",
    "status": "active",
    "progress": 0,
    "enrolledAt": "2026-07-17T02:00:00Z"
  }
  ```

### Get My Enrollments
* **Method**: `GET`
* **Path**: `/api/enrollments/my`
* **Authentication**: JWT Required
* **Success Response (200 OK)**: Returns list of enrollment objects.

---

## ✍️ 5. Assessment Service (`/api/assessments`)

### Get Assessment Questions
* **Method**: `GET`
* **Path**: `/api/assessments/:id`
* **Authentication**: JWT Required
* **Success Response (200 OK)**:
  ```json
  {
    "id": "a-uuid-1",
    "courseId": "c-uuid-1",
    "title": "Module 1 Quiz",
    "type": "quiz",
    "duration": 30,
    "questions": [
      {
        "id": "q-uuid-1",
        "text": "What does CSS stand for?",
        "type": "multiple_choice",
        "options": ["Cascading Style Sheets", "Creative Style System", "Computer Style Sheet"],
        "points": 10
      }
    ]
  }
  ```

### Submit Quiz Assessment Answers
* **Method**: `POST`
* **Path**: `/api/assessments/:id/submit`
* **Authentication**: JWT Required
* **Request Body**:
  ```json
  {
    "answers": {
      "q-uuid-1": "Cascading Style Sheets"
    }
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "submissionId": "s-uuid-1",
    "score": 100,
    "status": "graded",
    "passed": true
  }
  ```

---

## 💳 6. Payment Service (`/api/payments`)

### Create Course Purchase Invoice
* **Method**: `POST`
* **Path**: `/api/payments`
* **Authentication**: JWT Required
* **Request Body**:
  ```json
  {
    "learnerId": "u-uuid-1",
    "courseId": "c-uuid-1",
    "amount": 49.99,
    "currency": "USD"
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "id": "p-uuid-1",
    "learnerId": "u-uuid-1",
    "courseId": "c-uuid-1",
    "amount": 49.99,
    "currency": "USD",
    "status": "pending",
    "transactionId": "t-uuid-random-123",
    "createdAt": "2026-07-17T02:00:00Z"
  }
  ```

### Process Payment (Simulated Checkout)
* **Method**: `POST`
* **Path**: `/api/payments/:id/process`
* **Authentication**: JWT Required
* **Success Response (200 OK)**:
  ```json
  {
    "id": "p-uuid-1",
    "status": "success",
    "paidAt": "2026-07-17T02:01:00Z",
    "stripePaymentIntentId": "pi_simulated_171819"
  }
  ```

### Get User Purchase History
* **Method**: `GET`
* **Path**: `/api/payments/user/:learnerId`
* **Authentication**: JWT Required
* **Success Response (200 OK)**: Returns list of transaction history records.

---

## 🏆 7. Certificate Service (`/api/certificates`)

### Verify Public Certificate number
* **Method**: `GET`
* **Path**: `/api/certificates/verify/:certificateNumber`
* **Authentication**: None
* **Success Response (200 OK)**:
  ```json
  {
    "valid": true,
    "source": "database",
    "certificate": {
      "id": "cert-uuid-1",
      "learnerId": "u-uuid-1",
      "courseId": "c-uuid-1",
      "courseTitle": "Intro to Web Design",
      "learnerName": "John Doe",
      "certificateNumber": "CERT-1234-5678",
      "status": "issued",
      "grade": "A",
      "score": 100,
      "issuedAt": "2026-07-17T03:00:00Z"
    }
  }
  ```

### Get My Certificates
* **Method**: `GET`
* **Path**: `/api/certificates/user/:learnerId`
* **Authentication**: JWT Required (matches path parameter)
* **Success Response (200 OK)**: Returns array of valid user certificates.

---

## 🔔 8. Notification Service (`/api/notifications`)

### Post General Contact Form Message
* **Method**: `POST`
* **Path**: `/api/notifications/contact`
* **Authentication**: None
* **Request Body**:
  ```json
  {
    "name": "Jane Miller",
    "email": "jane@example.com",
    "message": "Hello SmartLearn Team!"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Message received"
  }
  ```

---

## 📊 9. Analytics Service (`/api/analytics`)

### Get Dashboard Stats Summary (Admin-Only)
* **Method**: `GET`
* **Path**: `/api/analytics/dashboard`
* **Authentication**: JWT Required (Admin validation)
* **Success Response (200 OK)**:
  ```json
  {
    "totalCourses": 12,
    "totalLearners": 150,
    "totalEnrollments": 340,
    "totalRevenue": 15000,
    "totalCertificates": 85
  }
  ```
