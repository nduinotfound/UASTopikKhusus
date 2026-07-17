export interface UserRegisteredEvent {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  timestamp: Date;
}

export interface CourseCreatedEvent {
  courseId: string;
  title: string;
  instructorId: string;
  price: number;
  timestamp: Date;
}

export interface LearnerEnrolledEvent {
  enrollmentId: string;
  learnerId: string;
  courseId: string;
  timestamp: Date;
}

export interface PaymentSuccessEvent {
  paymentId: string;
  learnerId: string;
  courseId: string;
  amount: number;
  currency: string;
  timestamp: Date;
}

export interface PaymentFailedEvent {
  paymentId: string;
  learnerId: string;
  courseId: string;
  reason: string;
  timestamp: Date;
}

export interface AssignmentSubmittedEvent {
  submissionId: string;
  assessmentId: string;
  learnerId: string;
  courseId: string;
  timestamp: Date;
}

export interface QuizGradedEvent {
  assessmentId: string;
  learnerId: string;
  courseId: string;
  score: number;
  maxScore: number;
  passed: boolean;
  timestamp: Date;
}

export interface CertificateIssuedEvent {
  certificateId: string;
  learnerId: string;
  courseId: string;
  certificateUrl: string;
  timestamp: Date;
}

export interface EmailSentEvent {
  notificationId: string;
  recipientEmail: string;
  subject: string;
  template: string;
  timestamp: Date;
}

export interface AnalyticsUpdatedEvent {
  entityType: 'course' | 'learner' | 'enrollment';
  entityId: string;
  metric: string;
  value: number;
  timestamp: Date;
}
