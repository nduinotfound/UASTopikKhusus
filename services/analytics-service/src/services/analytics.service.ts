import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { AnalyticsRepository } from '../repositories/analytics.repository';
import { RedisService } from './redis.service';
import { RabbitMQService } from './rabbitmq.service';

@Injectable()
export class AnalyticsService implements OnModuleInit {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(
    private readonly analyticsRepository: AnalyticsRepository,
    private readonly redisService: RedisService,
    private readonly rabbitMQService: RabbitMQService,
  ) {}

  async onModuleInit() {
    // Subscribe to all events that need analytics tracking
    await this.subscribeToEvents();
  }

  private async subscribeToEvents() {
    // Course created
    await this.rabbitMQService.subscribe('analytics_course_created', 'course.created', async (data) => {
      this.logger.log(`Course created event: ${data.courseId}`);
      await this.analyticsRepository.findOrCreateCourseAnalytics(data.courseId, data.title);
      await this.analyticsRepository.logEvent('course.created', data.courseId, 'course', data);
      await this.redisService.invalidateDashboard();
    });

    // Learner enrolled
    await this.rabbitMQService.subscribe('analytics_learner_enrolled', 'learner.enrolled', async (data) => {
      this.logger.log(`Learner enrolled event: ${data.learnerId} -> ${data.courseId}`);
      
      // Update course analytics
      const courseAnalytics = await this.analyticsRepository.findOrCreateCourseAnalytics(data.courseId);
      await this.analyticsRepository.incrementCourseField(data.courseId, 'totalEnrollments');
      await this.analyticsRepository.incrementCourseField(data.courseId, 'activeEnrollments');

      // Update learner analytics
      const learnerAnalytics = await this.analyticsRepository.findOrCreateLearnerAnalytics(data.learnerId);
      await this.analyticsRepository.incrementLearnerField(data.learnerId, 'coursesEnrolled');
      await this.analyticsRepository.updateLearnerAnalytics(data.learnerId, {
        lastActivityAt: new Date(),
      });

      await this.analyticsRepository.logEvent('learner.enrolled', data.enrollmentId, 'enrollment', data);
      await this.redisService.invalidateDashboard();
    });

    // Assignment submitted
    await this.rabbitMQService.subscribe('analytics_assignment_submitted', 'assignment.submitted', async (data) => {
      this.logger.log(`Assignment submitted: ${data.submissionId}`);
      
      await this.analyticsRepository.incrementCourseField(data.courseId, 'totalSubmissions');
      await this.analyticsRepository.incrementLearnerField(data.learnerId, 'totalSubmissions');
      await this.analyticsRepository.updateLearnerAnalytics(data.learnerId, {
        lastActivityAt: new Date(),
      });

      await this.analyticsRepository.logEvent('assignment.submitted', data.submissionId, 'submission', data);
    });

    // Quiz graded
    await this.rabbitMQService.subscribe('analytics_quiz_graded', 'quiz.graded', async (data) => {
      this.logger.log(`Quiz graded: learner ${data.learnerId}, score ${data.score}`);
      
      await this.analyticsRepository.updateLearnerAnalytics(data.learnerId, {
        lastActivityAt: new Date(),
      });

      await this.analyticsRepository.logEvent('quiz.graded', data.assessmentId, 'assessment', data);
    });

    // Payment success
    await this.rabbitMQService.subscribe('analytics_payment_success', 'payment.success', async (data) => {
      this.logger.log(`Payment success: ${data.paymentId}`);
      
      const courseAnalytics = await this.analyticsRepository.findOrCreateCourseAnalytics(data.courseId);
      await this.analyticsRepository.incrementCourseField(data.courseId, 'totalRevenue', data.amount);

      const learnerAnalytics = await this.analyticsRepository.findOrCreateLearnerAnalytics(data.learnerId);
      await this.analyticsRepository.incrementLearnerField(data.learnerId, 'totalSpent', data.amount);

      await this.analyticsRepository.logEvent('payment.success', data.paymentId, 'payment', data);
      await this.redisService.invalidateDashboard();
    });

    // Certificate issued
    await this.rabbitMQService.subscribe('analytics_certificate_issued', 'certificate.issued', async (data) => {
      this.logger.log(`Certificate issued: ${data.certificateId}`);
      
      await this.analyticsRepository.incrementCourseField(data.courseId, 'certificatesIssued');
      await this.analyticsRepository.incrementLearnerField(data.learnerId, 'certificatesEarned');

      await this.analyticsRepository.logEvent('certificate.issued', data.certificateId, 'certificate', data);
      await this.redisService.invalidateDashboard();
    });

    this.logger.log('Analytics service subscribed to all events');
  }

  async getDashboard() {
    // Check cache
    const cached = await this.redisService.getCachedDashboard();
    if (cached) {
      return { ...cached, source: 'cache' };
    }

    const stats = await this.analyticsRepository.getDashboardStats();
    const recentEvents = await this.analyticsRepository.getRecentEvents(20);

    const dashboard = {
      ...stats,
      recentEvents,
    };

    await this.redisService.cacheDashboard(dashboard);
    return dashboard;
  }

  async getCourseAnalytics(courseId: string) {
    const cached = await this.redisService.getCachedCourseAnalytics(courseId);
    if (cached) return cached;

    const analytics = await this.analyticsRepository.getCourseAnalytics(courseId);
    if (analytics) {
      await this.redisService.cacheCourseAnalytics(courseId, analytics);
    }
    return analytics;
  }

  async getLearnerAnalytics(learnerId: string) {
    return this.analyticsRepository.getLearnerAnalytics(learnerId);
  }

  async getAllCourseAnalytics() {
    return this.analyticsRepository.getAllCourseAnalytics();
  }

  async getTopLearners(limit = 10) {
    return this.analyticsRepository.getTopLearners(limit);
  }

  async getRecentEvents(limit = 50) {
    return this.analyticsRepository.getRecentEvents(limit);
  }
}
