import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../entities/payment.entity';

@Injectable()
export class PaymentRepository {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
  ) {}

  async createPayment(data: Partial<Payment>): Promise<Payment> {
    const payment = this.paymentRepo.create(data);
    return this.paymentRepo.save(payment);
  }

  async findById(id: string): Promise<Payment | null> {
    return this.paymentRepo.findOne({ where: { id } });
  }

  async findByLearnerId(learnerId: string): Promise<Payment[]> {
    return this.paymentRepo.find({
      where: { learnerId },
      order: { createdAt: 'DESC' },
    });
  }

  async findByLearnerAndCourse(learnerId: string, courseId: string): Promise<Payment | null> {
    return this.paymentRepo.findOne({
      where: { learnerId, courseId, status: 'success' },
    });
  }

  async updateStatus(id: string, status: string, extra?: Partial<Payment>): Promise<void> {
    await this.paymentRepo.update(id, { status, ...extra });
  }

  async findAll(page = 1, limit = 20): Promise<{ data: Payment[]; total: number }> {
    const [data, total] = await this.paymentRepo.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total };
  }
}
