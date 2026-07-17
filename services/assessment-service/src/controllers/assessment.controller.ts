import { Controller, Get, Post, Put, Body, Param, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AssessmentService } from '../services/assessment.service';
import { CreateAssessmentDto, SubmitAnswerDto, GradeSubmissionDto } from '../dto/assessment.dto';

@ApiTags('Assessments')
@Controller()
export class AssessmentController {
  constructor(private readonly assessmentService: AssessmentService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create assessment' })
  async create(@Body() dto: CreateAssessmentDto) { return this.assessmentService.createAssessment(dto); }

  @Get(':id')
  @ApiOperation({ summary: 'Get assessment by ID' })
  async getById(@Param('id') id: string) { return this.assessmentService.getAssessment(id); }

  @Get('course/:courseId')
  @ApiOperation({ summary: 'Get assessments for a course' })
  async getByCourse(@Param('courseId') courseId: string) { return this.assessmentService.getCourseAssessments(courseId); }

  @Post(':id/start')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Start quiz session' })
  async startQuiz(@Param('id') id: string, @Req() req: any) {
    return this.assessmentService.startQuizSession(req.headers['x-user-id'] || 'system', id);
  }

  @Post('submit')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Submit answers' })
  async submit(@Body() dto: SubmitAnswerDto, @Req() req: any) {
    return this.assessmentService.submitAnswers(req.headers['x-user-id'] || 'system', dto);
  }

  @Put('submissions/:id/grade')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Grade a submission (instructor)' })
  async grade(@Param('id') id: string, @Body() dto: GradeSubmissionDto) {
    return this.assessmentService.gradeSubmission(id, dto);
  }

  @Get(':id/submissions')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all submissions for assessment' })
  async getSubmissions(@Param('id') id: string) { return this.assessmentService.getSubmissions(id); }

  @Get(':id/my-submissions')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my submissions' })
  async getMySubmissions(@Param('id') id: string, @Req() req: any) {
    return this.assessmentService.getMySubmissions(req.headers['x-user-id'] || 'system', id);
  }
}
