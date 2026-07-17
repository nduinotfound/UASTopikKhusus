import { Controller, Get, Post, Put, Body, Param, Query, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { EnrollmentService } from '../services/enrollment.service';
import { CreateEnrollmentDto, UpdateProgressDto } from '../dto/enrollment.dto';

@ApiTags('Enrollments')
@Controller()
export class EnrollmentController {
  constructor(private readonly enrollmentService: EnrollmentService) {}

  @Get('my')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my enrollments' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getMyEnrollments(@Req() req: any, @Query('page') page = 1, @Query('limit') limit = 20) {
    const learnerId = req.headers['x-user-id'] || 'system';
    return this.enrollmentService.getMyEnrollments(learnerId, +page, +limit);
  }

  @Get('course/:courseId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get enrollment for a specific course' })
  async getEnrollment(@Req() req: any, @Param('courseId') courseId: string) {
    const learnerId = req.headers['x-user-id'] || 'system';
    return this.enrollmentService.getEnrollment(learnerId, courseId);
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Enroll in a course' })
  async enroll(@Req() req: any, @Body() dto: CreateEnrollmentDto) {
    const learnerId = req.headers['x-user-id'] || 'system';
    return this.enrollmentService.createEnrollment(learnerId, dto);
  }

  @Put('course/:courseId/progress')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update lesson progress' })
  async updateProgress(@Req() req: any, @Param('courseId') courseId: string, @Body() dto: UpdateProgressDto) {
    const learnerId = req.headers['x-user-id'] || 'system';
    return this.enrollmentService.updateProgress(learnerId, courseId, dto);
  }
}
