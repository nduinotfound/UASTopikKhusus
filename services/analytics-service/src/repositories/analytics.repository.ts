import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CourseAnalytics, LearnerAnalytics, PlatformEvent } from '../entities/analytics.entity';

@Injectable()
export class AnalyticsRepository {
  constructor(
    @InjectRepository(CourseAnalytics)
    private readonly courseAnalyticsRepo: Repository<CourseAnalytics>,
    @InjectRepository(LearnerAnalytics)
    private readonly learnerAnalyticsRepo: Repository<LearnerAnalytics>,
    @InjectRepository(PlatformEvent)
    private readonly eventRepo: Repository<PlatformEvent>,
  ) {}

  // --- Course Analytics ---
  async findOrCreateCourseAnalytics(courseId: string, courseTitle?: string): Promise<CourseAnalytics> {
    let analytics = await this.courseAnalyticsRepo.findOne({ where: { courseId } });
    if (!analytics) {
      analytics = this.courseAnalyticsRepo.create({ courseId, courseTitle });
      analytics = await this.courseAnalyticsRepo.save(analytics);
    }
    return analytics;
  }

  async updateCourseAnalytics(courseId: string, data: Partial<CourseAnalytics>): Promise<void> {
    await this.courseAnalyticsRepo.update({ courseId }, data);
  }

  async incrementCourseField(courseId: string, field: string, value = 1): Promise<void> {
    await this.courseAnalyticsRepo
      .createQueryBuilder()
      .update()
      .set({ [field]: () => `"${field}" + ${value}` })
      .where('courseId = :courseId', { courseId })
      .execute();
  }

  async getAllCourseAnalytics(): Promise<CourseAnalytics[]> {
    return this.courseAnalyticsRepo.find({ order: { totalEnrollments: 'DESC' } });
  }

  async getCourseAnalytics(courseId: string): Promise<CourseAnalytics | null> {
    return this.courseAnalyticsRepo.findOne({ where: { courseId } });
  }

  // --- Learner Analytics ---
  async findOrCreateLearnerAnalytics(learnerId: string, learnerName?: string): Promise<LearnerAnalytics> {
    let analytics = await this.learnerAnalyticsRepo.findOne({ where: { learnerId } });
    if (!analytics) {
      analytics = this.learnerAnalyticsRepo.create({ learnerId, learnerName });
      analytics = await this.learnerAnalyticsRepo.save(analytics);
    }
    return analytics;
  }

  async updateLearnerAnalytics(learnerId: string, data: Partial<LearnerAnalytics>): Promise<void> {
    await this.learnerAnalyticsRepo.update({ learnerId }, data);
  }

  async incrementLearnerField(learnerId: string, field: string, value = 1): Promise<void> {
    await this.learnerAnalyticsRepo
      .createQueryBuilder()
      .update()
      .set({ [field]: () => `"${field}" + ${value}` })
      .where('learnerId = :learnerId', { learnerId })
      .execute();
  }

  async getLearnerAnalytics(learnerId: string): Promise<LearnerAnalytics | null> {
    return this.learnerAnalyticsRepo.findOne({ where: { learnerId } });
  }

  async getTopLearners(limit = 10): Promise<LearnerAnalytics[]> {
    return this.learnerAnalyticsRepo.find({
      order: { coursesCompleted: 'DESC' },
      take: limit,
    });
  }

  // --- Platform Events ---
  async logEvent(eventType: string, entityId?: string, entityType?: string, metadata?: any): Promise<PlatformEvent> {
    const event = this.eventRepo.create({ eventType, entityId, entityType, metadata });
    return this.eventRepo.save(event);
  }

  async getRecentEvents(limit = 50): Promise<PlatformEvent[]> {
    return this.eventRepo.find({
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  // --- Dashboard Aggregates ---
  async getDashboardStats(): Promise<any> {
    const totalCourses = await this.courseAnalyticsRepo.count();
    const totalLearners = await this.learnerAnalyticsRepo.count();

    const enrollmentResult = await this.courseAnalyticsRepo
      .createQueryBuilder('ca')
      .select('SUM(ca.totalEnrollments)', 'totalEnrollments')
      .addSelect('SUM(ca.totalRevenue)', 'totalRevenue')
      .addSelect('SUM(ca.certificatesIssued)', 'totalCertificates')
      .getRawOne();

    return {
      totalCourses,
      totalLearners,
      totalEnrollments: parseInt(enrollmentResult?.totalEnrollments || '0'),
      totalRevenue: parseFloat(enrollmentResult?.totalRevenue || '0'),
      totalCertificates: parseInt(enrollmentResult?.totalCertificates || '0'),
    };
  }
}
