import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Assessment, Submission } from '../entities/assessment.entity';

@Injectable()
export class AssessmentRepository {
  constructor(
    @InjectRepository(Assessment) private readonly assessmentRepo: Repository<Assessment>,
    @InjectRepository(Submission) private readonly submissionRepo: Repository<Submission>,
  ) {}

  async createAssessment(data: Partial<Assessment>) { return this.assessmentRepo.save(this.assessmentRepo.create(data)); }
  async findAssessmentById(id: string) { return this.assessmentRepo.findOne({ where: { id } }); }
  async findAssessmentsByCourse(courseId: string) { return this.assessmentRepo.find({ where: { courseId }, order: { createdAt: 'ASC' } }); }
  async updateAssessment(id: string, data: Partial<Assessment>) { await this.assessmentRepo.update(id, data); return this.findAssessmentById(id); }
  async deleteAssessment(id: string) { await this.assessmentRepo.delete(id); }

  async createSubmission(data: Partial<Submission>) { return this.submissionRepo.save(this.submissionRepo.create(data)); }
  async findSubmissionById(id: string) { return this.submissionRepo.findOne({ where: { id } }); }
  async findSubmissionsByLearner(learnerId: string, assessmentId: string) {
    return this.submissionRepo.find({ where: { learnerId, assessmentId }, order: { createdAt: 'DESC' } });
  }
  async findSubmissionsByAssessment(assessmentId: string) {
    return this.submissionRepo.find({ where: { assessmentId }, order: { createdAt: 'DESC' } });
  }
  async updateSubmission(id: string, data: Partial<Submission>) { await this.submissionRepo.update(id, data); return this.findSubmissionById(id); }
  async countAttempts(learnerId: string, assessmentId: string) { return this.submissionRepo.count({ where: { learnerId, assessmentId } }); }
}
