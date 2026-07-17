export enum EventPatterns {
  // Auth Events
  USER_REGISTERED = 'user.registered',

  // Course Events
  COURSE_CREATED = 'course.created',

  // Enrollment Events
  LEARNER_ENROLLED = 'learner.enrolled',

  // Payment Events
  PAYMENT_SUCCESS = 'payment.success',
  PAYMENT_FAILED = 'payment.failed',

  // Assessment Events
  ASSIGNMENT_SUBMITTED = 'assignment.submitted',
  QUIZ_GRADED = 'quiz.graded',

  // Certificate Events
  CERTIFICATE_ISSUED = 'certificate.issued',

  // Notification Events
  EMAIL_SENT = 'email.sent',

  // Analytics Events
  ANALYTICS_UPDATED = 'analytics.updated',
}

export enum Queues {
  AUTH_QUEUE = 'auth_queue',
  USER_QUEUE = 'user_queue',
  COURSE_QUEUE = 'course_queue',
  ENROLLMENT_QUEUE = 'enrollment_queue',
  ASSESSMENT_QUEUE = 'assessment_queue',
  PAYMENT_QUEUE = 'payment_queue',
  CERTIFICATE_QUEUE = 'certificate_queue',
  NOTIFICATION_QUEUE = 'notification_queue',
  ANALYTICS_QUEUE = 'analytics_queue',
}

export enum Exchanges {
  SMARTLEARN_EXCHANGE = 'smartlearn_exchange',
}
