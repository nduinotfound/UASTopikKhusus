import { Injectable, NotFoundException, BadRequestException, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqp from 'amqplib';
import Redis from 'ioredis';
import { AssessmentRepository } from '../repositories/assessment.repository';
import { CreateAssessmentDto, SubmitAnswerDto, GradeSubmissionDto } from '../dto/assessment.dto';

@Injectable()
export class AssessmentService implements OnModuleInit {
  private readonly logger = new Logger(AssessmentService.name);
  private channel: amqp.Channel;
  private redis: Redis;
  private readonly exchange = 'smartlearn_exchange';

  constructor(
    private readonly assessmentRepo: AssessmentRepository,
    private readonly configService: ConfigService,
  ) {
    this.redis = new Redis({
      host: configService.get('REDIS_HOST', 'localhost'),
      port: configService.get('REDIS_PORT', 6379),
    });
  }

  async onModuleInit() {
    const conn = await amqp.connect(this.configService.get('RABBITMQ_URL', 'amqp://localhost:5672'));
    this.channel = await conn.createChannel();
    await this.channel.assertExchange(this.exchange, 'topic', { durable: true });
  }

  private async publish(key: string, msg: any) {
    this.channel.publish(this.exchange, key, Buffer.from(JSON.stringify(msg)), { persistent: true });
  }

  async createAssessment(dto: CreateAssessmentDto) {
    return this.assessmentRepo.createAssessment(dto);
  }

  async getAssessment(id: string) {
    const assessment = await this.assessmentRepo.findAssessmentById(id);
    if (!assessment) throw new NotFoundException('Assessment not found');
    return assessment;
  }

  async getCourseAssessments(courseId: string) {
    return this.assessmentRepo.findAssessmentsByCourse(courseId);
  }

  async startQuizSession(learnerId: string, assessmentId: string) {
    const assessment = await this.getAssessment(assessmentId);
    const attempts = await this.assessmentRepo.countAttempts(learnerId, assessmentId);
    if (attempts >= assessment.maxAttempts) {
      throw new BadRequestException('Maximum attempts reached');
    }

    // Cache quiz session in Redis
    const sessionKey = `quiz:session:${learnerId}:${assessmentId}`;
    await this.redis.setex(sessionKey, assessment.duration * 60, JSON.stringify({
      assessmentId,
      learnerId,
      startedAt: new Date(),
      duration: assessment.duration,
      questions: assessment.questions,
    }));

    return {
      assessmentId,
      duration: assessment.duration,
      questionsCount: assessment.questions?.length || 0,
      attemptsRemaining: assessment.maxAttempts - attempts - 1,
      startedAt: new Date(),
    };
  }

  async submitAnswers(learnerId: string, dto: SubmitAnswerDto) {
    const assessment = await this.getAssessment(dto.assessmentId);
    const sessionKey = `quiz:session:${learnerId}:${dto.assessmentId}`;

    // Check if session is valid (not expired)
    const session = await this.redis.get(sessionKey);
    if (!session && assessment.type === 'quiz') {
      throw new BadRequestException('Quiz session expired');
    }

    // Auto-grade for quiz type
    let score = 0;
    if (assessment.type === 'quiz' && assessment.questions) {
      const questions = assessment.questions;
      dto.answers.forEach((answer: any, idx: number) => {
        if (questions[idx] && answer.selected === questions[idx].correctAnswer) {
          score += questions[idx].points || (assessment.maxScore / questions.length);
        }
      });
    }

    const submission = await this.assessmentRepo.createSubmission({
      assessmentId: dto.assessmentId,
      learnerId,
      courseId: assessment.courseId,
      answers: dto.answers,
      score: assessment.type === 'quiz' ? score : undefined,
      status: assessment.type === 'quiz' ? 'graded' : 'submitted',
      startedAt: session ? JSON.parse(session).startedAt : new Date(),
      submittedAt: new Date(),
      gradedAt: assessment.type === 'quiz' ? new Date() : undefined,
    });

    // Clear quiz session
    await this.redis.del(sessionKey);

    if (assessment.type === 'quiz') {
      const passed = score >= (assessment.maxScore * assessment.passingScore / 100);
      await this.publish('quiz.graded', {
        assessmentId: assessment.id,
        learnerId,
        courseId: assessment.courseId,
        score,
        maxScore: assessment.maxScore,
        passed,
        timestamp: new Date(),
      });
    } else {
      await this.publish('assignment.submitted', {
        submissionId: submission.id,
        assessmentId: dto.assessmentId,
        learnerId,
        courseId: assessment.courseId,
        timestamp: new Date(),
      });
    }

    return submission;
  }

  async gradeSubmission(submissionId: string, dto: GradeSubmissionDto) {
    const submission = await this.assessmentRepo.findSubmissionById(submissionId);
    if (!submission) throw new NotFoundException('Submission not found');

    const assessment = await this.getAssessment(submission.assessmentId);
    const passed = dto.score >= (assessment.maxScore * assessment.passingScore / 100);

    const updated = await this.assessmentRepo.updateSubmission(submissionId, {
      score: dto.score,
      feedback: dto.feedback,
      status: 'graded',
      gradedAt: new Date(),
    });

    await this.publish('quiz.graded', {
      assessmentId: submission.assessmentId,
      learnerId: submission.learnerId,
      courseId: submission.courseId,
      score: dto.score,
      maxScore: assessment.maxScore,
      passed,
      timestamp: new Date(),
    });

    return updated;
  }

  async getSubmissions(assessmentId: string) {
    return this.assessmentRepo.findSubmissionsByAssessment(assessmentId);
  }

  async getMySubmissions(learnerId: string, assessmentId: string) {
    return this.assessmentRepo.findSubmissionsByLearner(learnerId, assessmentId);
  }
}
