import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsOptional,
  Min,
  Max,
} from 'class-validator';

export class IssueCertificateDto {
  @ApiProperty({ example: 'user-uuid-here' })
  @IsString()
  @IsNotEmpty()
  learnerId: string;

  @ApiProperty({ example: 'course-uuid-here' })
  @IsString()
  @IsNotEmpty()
  courseId: string;

  @ApiProperty({ example: 'Introduction to TypeScript' })
  @IsString()
  @IsOptional()
  courseTitle?: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @IsOptional()
  learnerName?: string;

  @ApiProperty({ example: 92.5, required: false })
  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(100)
  finalScore?: number;
}

export class VerifyCertificateDto {
  @ApiProperty({ example: 'CERT-XXXXXX' })
  @IsString()
  @IsNotEmpty()
  certificateNumber: string;
}

export class CertificateResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  learnerId: string;

  @ApiProperty()
  courseId: string;

  @ApiProperty()
  certificateNumber: string;

  @ApiProperty()
  courseTitle: string;

  @ApiProperty()
  learnerName: string;

  @ApiProperty()
  status: string;

  @ApiProperty()
  verificationUrl: string;

  @ApiProperty()
  issuedAt: Date;
}
