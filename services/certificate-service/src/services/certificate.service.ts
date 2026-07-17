import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { CertificateRepository } from '../repositories/certificate.repository';
import { RedisService } from './redis.service';
import { RabbitMQService } from './rabbitmq.service';
import { IssueCertificateDto } from '../dto/certificate.dto';

@Injectable()
export class CertificateService implements OnModuleInit {
  private readonly logger = new Logger(CertificateService.name);

  constructor(
    private readonly certificateRepository: CertificateRepository,
    private readonly redisService: RedisService,
    private readonly rabbitMQService: RabbitMQService,
  ) {}

  async onModuleInit() {
    // Subscribe to quiz.graded events for auto-issuing certificates
    await this.rabbitMQService.subscribe('certificate_queue', 'quiz.graded', async (data) => {
      this.logger.log(`Quiz graded event received: learner ${data.learnerId}, course ${data.courseId}`);
      if (data.passed) {
        try {
          await this.issueCertificate({
            learnerId: data.learnerId,
            courseId: data.courseId,
            finalScore: data.score,
            courseTitle: data.courseTitle || 'Course',
            learnerName: data.learnerName || 'Learner',
          });
        } catch (error) {
          this.logger.error(`Failed to auto-issue certificate: ${error.message}`);
        }
      }
    });
  }

  async issueCertificate(dto: IssueCertificateDto) {
    // Check if certificate already exists
    const existing = await this.certificateRepository.findByLearnerAndCourse(
      dto.learnerId,
      dto.courseId,
    );
    if (existing) {
      throw new BadRequestException('Certificate already issued for this course');
    }

    const certificateNumber = this.generateCertificateNumber();
    const verificationUrl = `https://smartlearn.com/verify/${certificateNumber}`;

    const certificate = await this.certificateRepository.createCertificate({
      learnerId: dto.learnerId,
      courseId: dto.courseId,
      certificateNumber,
      courseTitle: dto.courseTitle,
      learnerName: dto.learnerName,
      finalScore: dto.finalScore,
      verificationUrl,
      status: 'issued',
      issuedAt: new Date(),
    });

    // Cache verification
    await this.redisService.cacheCertificateVerification(certificateNumber, {
      valid: true,
      certificateNumber,
      learnerName: dto.learnerName,
      courseTitle: dto.courseTitle,
      issuedAt: certificate.issuedAt,
    });

    // Publish certificate.issued event
    await this.rabbitMQService.publish('certificate.issued', {
      certificateId: certificate.id,
      learnerId: certificate.learnerId,
      courseId: certificate.courseId,
      certificateUrl: verificationUrl,
      timestamp: new Date(),
    });

    this.logger.log(`Certificate issued: ${certificateNumber} for learner ${dto.learnerId}`);
    return certificate;
  }

  async verifyCertificate(certificateNumber: string) {
    // Check cache first
    const cached = await this.redisService.getCachedVerification(certificateNumber);
    if (cached) {
      return { ...cached, source: 'cache' };
    }

    // Check database
    const certificate = await this.certificateRepository.findByCertificateNumber(certificateNumber);
    if (!certificate) {
      return { valid: false, message: 'Certificate not found' };
    }

    const result = {
      valid: certificate.status === 'issued',
      certificateNumber: certificate.certificateNumber,
      learnerName: certificate.learnerName,
      courseTitle: certificate.courseTitle,
      finalScore: certificate.finalScore,
      issuedAt: certificate.issuedAt,
      status: certificate.status,
    };

    // Cache the result
    await this.redisService.cacheCertificateVerification(certificateNumber, result);
    return { ...result, source: 'database' };
  }

  async getCertificateById(id: string) {
    const certificate = await this.certificateRepository.findById(id);
    if (!certificate) {
      throw new NotFoundException('Certificate not found');
    }
    return certificate;
  }

  async getUserCertificates(learnerId: string) {
    return this.certificateRepository.findByLearnerId(learnerId);
  }

  async revokeCertificate(id: string) {
    const certificate = await this.certificateRepository.findById(id);
    if (!certificate) {
      throw new NotFoundException('Certificate not found');
    }
    await this.certificateRepository.revokeCertificate(id);
    await this.redisService.invalidateVerificationCache(certificate.certificateNumber);
    return { message: 'Certificate revoked' };
  }

  async getAllCertificates(page = 1, limit = 20) {
    const result = await this.certificateRepository.findAll(page, limit);
    return {
      ...result,
      page,
      limit,
      totalPages: Math.ceil(result.total / limit),
    };
  }

  private generateCertificateNumber(): string {
    const prefix = 'CERT';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  }
}
