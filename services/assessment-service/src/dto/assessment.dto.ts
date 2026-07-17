import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsArray, IsEnum, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAssessmentDto {
  @ApiProperty() @IsString() courseId: string;
  @ApiPropertyOptional() @IsString() @IsOptional() moduleId?: string;
  @ApiProperty() @IsString() title: string;
  @ApiPropertyOptional() @IsString() @IsOptional() description?: string;
  @ApiProperty({ enum: ['quiz', 'assignment'] }) @IsEnum(['quiz', 'assignment']) type: string;
  @ApiPropertyOptional() @IsNumber() @IsOptional() @Type(() => Number) duration?: number;
  @ApiPropertyOptional() @IsNumber() @Min(0) @Max(100) @IsOptional() @Type(() => Number) passingScore?: number;
  @ApiPropertyOptional() @IsNumber() @IsOptional() @Type(() => Number) maxScore?: number;
  @ApiPropertyOptional() @IsArray() @IsOptional() questions?: any[];
}

export class SubmitAnswerDto {
  @ApiProperty() @IsString() assessmentId: string;
  @ApiProperty() @IsArray() answers: any[];
}

export class GradeSubmissionDto {
  @ApiProperty() @IsNumber() @Type(() => Number) score: number;
  @ApiPropertyOptional() @IsString() @IsOptional() feedback?: string;
}
