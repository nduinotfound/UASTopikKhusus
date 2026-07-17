import { Injectable, NotFoundException, ConflictException, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqp from 'amqplib';
import { EnrollmentRepository } from '../repositories/enrollment.repository';
import { CreateEnrollmentDto, UpdateProgressDto } from '../dto/enrollment.dto';

@Injectable()
export class EnrollmentService implements OnModuleInit {
  private readonly logger = new Logger(EnrollmentService.name);
  private channel: amqp.Channel;
  private readonly exchange = 'smartlearn_exchange';

  constructor(
    private readonly enrollmentRepo: EnrollmentRepository,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit() {
    const url = this.configService.get('RABBITMQ_URL', 'amqp://localhost:5672');
    const connection = await amqp.connect(url);
    this.channel = await connection.createChannel();
    await this.channel.assertExchange(this.exchange, 'topic', { durable: true });

    // Listen for payment.success to activate enrollment
    const q = await this.channel.assertQueue('enrollment_queue', { durable: true });
    await this.channel.bindQueue(q.queue, this.exchange, 'payment.success');
    this.channel.consume(q.queue, async (msg) => {
      if (msg) {
        try {
          const data = JSON.parse(msg.content.toString());
          this.logger.log(`Payment success for course ${data.courseId}, learner ${data.learnerId}`);
          await this.activateEnrollment(data.learnerId, data.courseId);
          this.channel.ack(msg);
        } catch (e) {
          this.logger.error('Error processing payment.success', e);
          this.channel.nack(msg, false, true);
        }
      }
    });

    // Listen for quiz.graded to check completion
    const q2 = await this.channel.assertQueue('enrollment_grade_queue', { durable: true });
    await this.channel.bindQueue(q2.queue, this.exchange, 'quiz.graded');
    this.channel.consume(q2.queue, async (msg) => {
      if (msg) {
        try {
          const data = JSON.parse(msg.content.toString());
          if (data.passed) {
            this.logger.log(`Quiz passed, checking completion for course ${data.courseId}`);
            await this.checkAndMarkCompletion(data.learnerId, data.courseId);
          }
          this.channel.ack(msg);
        } catch (e) {
          this.channel.nack(msg, false, true);
        }
      }
    });

    this.logger.log('Enrollment Service subscribed to events');
  }

  private async publish(routingKey: string, message: any) {
    this.channel.publish(this.exchange, routingKey, Buffer.from(JSON.stringify(message)), { persistent: true });
  }

  async createEnrollment(learnerId: string, dto: CreateEnrollmentDto) {
    const existing = await this.enrollmentRepo.findByLearnerAndCourse(learnerId, dto.courseId);
    if (existing) throw new ConflictException('Already enrolled in this course');

    const enrollment = await this.enrollmentRepo.create({
      learnerId,
      courseId: dto.courseId,
      status: 'pending',
      completedLessons: [],
    });

    return enrollment;
  }

  async activateEnrollment(learnerId: string, courseId: string) {
    let enrollment = await this.enrollmentRepo.findByLearnerAndCourse(learnerId, courseId);
    if (!enrollment) {
      enrollment = await this.enrollmentRepo.create({
        learnerId,
        courseId,
        status: 'active',
        completedLessons: [],
      });
    } else {
      enrollment = await this.enrollmentRepo.update(enrollment.id, { status: 'active' });
    }

    await this.publish('learner.enrolled', {
      enrollmentId: enrollment!.id,
      learnerId,
      courseId,
      timestamp: new Date(),
    });

    return enrollment;
  }

  async getMyEnrollments(learnerId: string, page = 1, limit = 20) {
    const { data, total } = await this.enrollmentRepo.findByLearner(learnerId, page, limit);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getEnrollment(learnerId: string, courseId: string) {
    const enrollment = await this.enrollmentRepo.findByLearnerAndCourse(learnerId, courseId);
    if (!enrollment) throw new NotFoundException('Enrollment not found');
    return enrollment;
  }

  async updateProgress(learnerId: string, courseId: string, dto: UpdateProgressDto) {
    const enrollment = await this.enrollmentRepo.findByLearnerAndCourse(learnerId, courseId);
    if (!enrollment) throw new NotFoundException('Enrollment not found');

    const completedLessons = enrollment.completedLessons || [];
    if (!completedLessons.includes(dto.lessonId)) {
      completedLessons.push(dto.lessonId);
    }

    const updateData: any = {
      completedLessons,
      lastAccessedLessonId: dto.lessonId,
      lastAccessedAt: new Date(),
    };

    if (dto.progress !== undefined) {
      updateData.progress = dto.progress;
    }

    return this.enrollmentRepo.update(enrollment.id, updateData);
  }

  async checkAndMarkCompletion(learnerId: string, courseId: string) {
    const enrollment = await this.enrollmentRepo.findByLearnerAndCourse(learnerId, courseId);
    if (!enrollment || enrollment.status === 'completed') return;

    // Mark as completed if progress >= 100
    if (enrollment.progress >= 100) {
      await this.enrollmentRepo.update(enrollment.id, {
        status: 'completed',
        completedAt: new Date(),
        progress: 100,
      });

      await this.publish('analytics.updated', {
        entityType: 'enrollment',
        entityId: enrollment.id,
        metric: 'course_completed',
        value: 1,
        timestamp: new Date(),
      });
    }
  }
}
