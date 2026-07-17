import {
  Controller,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AnalyticsService } from '../services/analytics.service';
import { DashboardResponseDto, CourseAnalyticsResponseDto, LearnerAnalyticsResponseDto } from '../dto/analytics.dto';

@ApiTags('Analytics')
@Controller()
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get platform dashboard analytics' })
  @ApiResponse({ status: 200, description: 'Dashboard data', type: DashboardResponseDto })
  async getDashboard() {
    return this.analyticsService.getDashboard();
  }

  @Get('courses')
  @ApiOperation({ summary: 'Get all courses analytics' })
  @ApiResponse({ status: 200, description: 'All courses analytics' })
  async getAllCourseAnalytics() {
    return this.analyticsService.getAllCourseAnalytics();
  }

  @Get('courses/:courseId')
  @ApiOperation({ summary: 'Get analytics for a specific course' })
  @ApiResponse({ status: 200, description: 'Course analytics', type: CourseAnalyticsResponseDto })
  async getCourseAnalytics(@Param('courseId') courseId: string) {
    return this.analyticsService.getCourseAnalytics(courseId);
  }

  @Get('learners/top')
  @ApiOperation({ summary: 'Get top performing learners' })
  @ApiResponse({ status: 200, description: 'Top learners list' })
  async getTopLearners(@Query('limit') limit?: number) {
    return this.analyticsService.getTopLearners(limit || 10);
  }

  @Get('learners/:learnerId')
  @ApiOperation({ summary: 'Get analytics for a specific learner' })
  @ApiResponse({ status: 200, description: 'Learner analytics', type: LearnerAnalyticsResponseDto })
  async getLearnerAnalytics(@Param('learnerId') learnerId: string) {
    return this.analyticsService.getLearnerAnalytics(learnerId);
  }

  @Get('events')
  @ApiOperation({ summary: 'Get recent platform events' })
  @ApiResponse({ status: 200, description: 'Recent events list' })
  async getRecentEvents(@Query('limit') limit?: number) {
    return this.analyticsService.getRecentEvents(limit || 50);
  }
}
