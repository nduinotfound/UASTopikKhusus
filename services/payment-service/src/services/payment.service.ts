import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PaymentRepository } from '../repositories/payment.repository';
import { RedisService } from './redis.service';
import { RabbitMQService } from './rabbitmq.service';
import { CreatePaymentDto } from '../dto/payment.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private readonly paymentRepository: PaymentRepository,
    private readonly redisService: RedisService,
    private readonly rabbitMQService: RabbitMQService,
  ) {}

  async createPayment(dto: CreatePaymentDto) {
    // Check if already paid
    const existingPayment = await this.paymentRepository.findByLearnerAndCourse(
      dto.learnerId,
      dto.courseId,
    );
    if (existingPayment) {
      throw new BadRequestException('Course already purchased');
    }

    const payment = await this.paymentRepository.createPayment({
      learnerId: dto.learnerId,
      courseId: dto.courseId,
      amount: dto.amount,
      currency: dto.currency || 'USD',
      paymentMethod: dto.paymentMethod || 'stripe',
      status: 'pending',
      transactionId: uuidv4(),
    });

    this.logger.log(`Payment created: ${payment.id} for course ${dto.courseId}`);
    return payment;
  }

  async processPayment(paymentId: string) {
    const payment = await this.paymentRepository.findById(paymentId);
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== 'pending') {
      throw new BadRequestException(`Payment is already ${payment.status}`);
    }

    // Simulate payment processing (in production, integrate with Stripe API)
    try {
      await this.paymentRepository.updateStatus(paymentId, 'processing');

      // Simulate successful payment
      await this.paymentRepository.updateStatus(paymentId, 'success', {
        paidAt: new Date(),
        stripePaymentIntentId: `pi_simulated_${Date.now()}`,
      });

      // Cache payment verification
      await this.redisService.cachePaymentVerification(
        payment.learnerId,
        payment.courseId,
      );

      // Publish payment.success event
      await this.rabbitMQService.publish('payment.success', {
        paymentId: payment.id,
        learnerId: payment.learnerId,
        courseId: payment.courseId,
        amount: payment.amount,
        currency: payment.currency,
        timestamp: new Date(),
      });

      this.logger.log(`Payment successful: ${paymentId}`);

      const updatedPayment = await this.paymentRepository.findById(paymentId);
      return updatedPayment;
    } catch (error) {
      await this.paymentRepository.updateStatus(paymentId, 'failed', {
        failureReason: error.message || 'Payment processing failed',
      });

      // Publish payment.failed event
      await this.rabbitMQService.publish('payment.failed', {
        paymentId: payment.id,
        learnerId: payment.learnerId,
        courseId: payment.courseId,
        reason: error.message || 'Payment processing failed',
        timestamp: new Date(),
      });

      this.logger.error(`Payment failed: ${paymentId}`, error);
      throw new BadRequestException('Payment processing failed');
    }
  }

  async getPaymentById(id: string) {
    const payment = await this.paymentRepository.findById(id);
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    return payment;
  }

  async getUserPayments(learnerId: string) {
    return this.paymentRepository.findByLearnerId(learnerId);
  }

  async checkPaymentStatus(learnerId: string, courseId: string) {
    // Check cache first
    const cached = await this.redisService.isPaymentVerified(learnerId, courseId);
    if (cached) {
      return { paid: true, source: 'cache' };
    }

    // Check database
    const payment = await this.paymentRepository.findByLearnerAndCourse(learnerId, courseId);
    if (payment) {
      await this.redisService.cachePaymentVerification(learnerId, courseId);
      return { paid: true, source: 'database' };
    }

    return { paid: false };
  }

  async getAllPayments(page = 1, limit = 20) {
    const result = await this.paymentRepository.findAll(page, limit);
    return {
      ...result,
      page,
      limit,
      totalPages: Math.ceil(result.total / limit),
    };
  }
}
