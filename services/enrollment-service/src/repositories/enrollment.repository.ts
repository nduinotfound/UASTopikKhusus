import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Enrollment } from '../entities/enrollment.entity';

@Injectable()
export class EnrollmentRepository {
  constructor(@InjectRepository(Enrollment) private readonly repo: Repository<Enrollment>) {}

  async create(data: Partial<Enrollment>): Promise<Enrollment> {
    return this.repo.save(this.repo.create(data));
  }

  async findById(id: string): Promise<Enrollment | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findByLearnerAndCourse(learnerId: string, courseId: string): Promise<Enrollment | null> {
    return this.repo.findOne({ where: { learnerId, courseId } });
  }

  async findByLearner(learnerId: string, page = 1, limit = 20) {
    const [data, total] = await this.repo.findAndCount({
      where: { learnerId },
      skip: (page - 1) * limit,
      take: limit,
      order: { updatedAt: 'DESC' },
    });
    return { data, total };
  }

  async findByCourse(courseId: string, page = 1, limit = 20) {
    const [data, total] = await this.repo.findAndCount({
      where: { courseId },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total };
  }

  async update(id: string, data: Partial<Enrollment>): Promise<Enrollment | null> {
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async countByCourse(courseId: string): Promise<number> {
    return this.repo.count({ where: { courseId } });
  }

  async countCompleted(learnerId: string): Promise<number> {
    return this.repo.count({ where: { learnerId, status: 'completed' } });
  }
}
