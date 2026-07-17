// ========================
// User & Auth Types
// ========================
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'instructor' | 'learner';
  avatar?: string;
  bio?: string;
  phone?: string;
  isEmailVerified?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    role: string;
    firstName?: string;
    lastName?: string;
  };
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: 'learner' | 'instructor';
}

// ========================
// Course Types
// ========================
export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  instructorId: string;
  thumbnail?: string;
  previewVideo?: string;
  price: number;
  currency: string;
  status: 'draft' | 'published' | 'archived';
  category?: string;
  tags?: string[];
  level: 'beginner' | 'intermediate' | 'advanced';
  language?: string;
  duration?: string;
  requirements?: string[];
  learningOutcomes?: string[];
  enrollmentCount: number;
  rating: number;
  reviewCount: number;
  modules?: Module[];
  createdAt: string;
  updatedAt: string;
}

export interface Module {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  order: number;
  lessons?: Lesson[];
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  content?: string;
  videoUrl?: string;
  duration?: string;
  order: number;
  isFree?: boolean;
}

export interface CourseListResponse {
  data: Course[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ========================
// Enrollment Types
// ========================
export interface Enrollment {
  id: string;
  learnerId: string;
  courseId: string;
  status: 'pending' | 'active' | 'completed' | 'cancelled';
  progress: number;
  completedLessons?: string[];
  enrolledAt: string;
  completedAt?: string;
  course?: Course;
}

// ========================
// Payment Types
// ========================
export interface Payment {
  id: string;
  learnerId: string;
  courseId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'success' | 'failed' | 'refunded';
  paymentMethod: string;
  transactionId?: string;
  stripePaymentIntentId?: string;
  failureReason?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ========================
// Assessment Types
// ========================
export interface Assessment {
  id: string;
  courseId: string;
  title: string;
  type: 'quiz' | 'assignment';
  description?: string;
  questions?: Question[];
  duration?: number;
  passingScore: number;
  createdAt: string;
}

export interface Question {
  id: string;
  text: string;
  type: 'multiple_choice' | 'true_false' | 'short_answer';
  options?: string[];
  correctAnswer?: string;
  points: number;
}

export interface Submission {
  id: string;
  assessmentId: string;
  learnerId: string;
  answers: any;
  score?: number;
  status: 'submitted' | 'grading' | 'graded';
  submittedAt: string;
  gradedAt?: string;
}

// ========================
// Certificate Types
// ========================
export interface Certificate {
  id: string;
  learnerId: string;
  courseId: string;
  courseTitle: string;
  learnerName: string;
  certificateNumber: string;
  issuedAt: string;
  status: 'pending' | 'issued' | 'revoked';
  grade?: string;
  score?: number;
}

export interface CertificateVerification {
  valid: boolean;
  certificate?: Certificate;
  source?: 'cache' | 'database';
}

// ========================
// Notification Types
// ========================
export interface Notification {
  id: string;
  recipientId: string;
  type: 'email' | 'in_app' | 'push';
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

// ========================
// Analytics Types
// ========================
export interface DashboardData {
  totalCourses: number;
  totalLearners: number;
  totalEnrollments: number;
  totalRevenue: number;
  totalCertificates: number;
  recentEvents: AnalyticsEvent[];
}

export interface AnalyticsEvent {
  id: string;
  eventType: string;
  data: any;
  timestamp: string;
}

export interface CourseAnalytics {
  courseId: string;
  courseTitle: string;
  totalEnrollments: number;
  completionRate: number;
  averageScore: number;
  totalRevenue: number;
}

export interface LearnerAnalytics {
  learnerId: string;
  coursesEnrolled: number;
  coursesCompleted: number;
  averageScore: number;
  certificatesEarned: number;
}
