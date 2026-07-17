import { ApiProperty } from '@nestjs/swagger';

export class DashboardResponseDto {
  @ApiProperty()
  totalCourses: number;

  @ApiProperty()
  totalLearners: number;

  @ApiProperty()
  totalEnrollments: number;

  @ApiProperty()
  totalRevenue: number;

  @ApiProperty()
  totalCertificates: number;

  @ApiProperty()
  recentEvents: any[];
}

export class CourseAnalyticsResponseDto {
  @ApiProperty()
  courseId: string;

  @ApiProperty()
  courseTitle: string;

  @ApiProperty()
  totalEnrollments: number;

  @ApiProperty()
  completionRate: number;

  @ApiProperty()
  averageScore: number;

  @ApiProperty()
  totalRevenue: number;
}

export class LearnerAnalyticsResponseDto {
  @ApiProperty()
  learnerId: string;

  @ApiProperty()
  coursesEnrolled: number;

  @ApiProperty()
  coursesCompleted: number;

  @ApiProperty()
  averageScore: number;

  @ApiProperty()
  certificatesEarned: number;
}
