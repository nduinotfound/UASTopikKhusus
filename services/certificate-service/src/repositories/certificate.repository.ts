import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Certificate } from '../entities/certificate.entity';

@Injectable()
export class CertificateRepository {
  constructor(
    @InjectRepository(Certificate)
    private readonly certRepo: Repository<Certificate>,
  ) {}

  async createCertificate(data: Partial<Certificate>): Promise<Certificate> {
    const cert = this.certRepo.create(data);
    return this.certRepo.save(cert);
  }

  async findById(id: string): Promise<Certificate | null> {
    return this.certRepo.findOne({ where: { id } });
  }

  async findByCertificateNumber(certificateNumber: string): Promise<Certificate | null> {
    return this.certRepo.findOne({ where: { certificateNumber } });
  }

  async findByLearnerId(learnerId: string): Promise<Certificate[]> {
    return this.certRepo.find({
      where: { learnerId },
      order: { issuedAt: 'DESC' },
    });
  }

  async findByLearnerAndCourse(learnerId: string, courseId: string): Promise<Certificate | null> {
    return this.certRepo.findOne({
      where: { learnerId, courseId, status: 'issued' },
    });
  }

  async revokeCertificate(id: string): Promise<void> {
    await this.certRepo.update(id, { status: 'revoked', revokedAt: new Date() });
  }

  async findAll(page = 1, limit = 20): Promise<{ data: Certificate[]; total: number }> {
    const [data, total] = await this.certRepo.findAndCount({
      order: { issuedAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total };
  }
}
