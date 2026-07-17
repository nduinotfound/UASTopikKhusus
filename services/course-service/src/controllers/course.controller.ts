import {
  Controller, Get, Post, Put, Delete, Body, Param, Query, Req,
  HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CourseService } from '../services/course.service';
import { CreateCourseDto, UpdateCourseDto, CreateModuleDto, CreateLessonDto } from '../dto/course.dto';

@ApiTags('Courses')
@Controller()
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @Get()
  @ApiOperation({ summary: 'Get all published courses' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'level', required: false })
  @ApiQuery({ name: 'search', required: false })
  async getAll(
    @Query('page') page = 1, @Query('limit') limit = 20,
    @Query('category') category?: string, @Query('level') level?: string,
    @Query('search') search?: string,
  ) {
    return this.courseService.getAllCourses(+page, +limit, {
      category, level, search, status: 'published',
    });
  }

  @Get('popular')
  @ApiOperation({ summary: 'Get popular courses' })
  async getPopular() {
    return this.courseService.getPopularCourses();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get course by ID' })
  async getById(@Param('id') id: string) {
    return this.courseService.getCourseById(id);
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get course by slug' })
  async getBySlug(@Param('slug') slug: string) {
    return this.courseService.getCourseBySlug(slug);
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new course (Instructor)' })
  async create(@Body() dto: CreateCourseDto, @Req() req: any) {
    const instructorId = req.headers['x-user-id'] || 'system';
    return this.courseService.createCourse(instructorId, dto);
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update course' })
  async update(@Param('id') id: string, @Body() dto: UpdateCourseDto, @Req() req: any) {
    const instructorId = req.headers['x-user-id'] || 'system';
    return this.courseService.updateCourse(id, instructorId, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete course' })
  async delete(@Param('id') id: string, @Req() req: any) {
    const instructorId = req.headers['x-user-id'] || 'system';
    return this.courseService.deleteCourse(id, instructorId);
  }

  @Post(':courseId/modules')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add module to course' })
  async addModule(@Param('courseId') courseId: string, @Body() dto: CreateModuleDto) {
    return this.courseService.addModule(courseId, dto);
  }

  @Post('modules/:moduleId/lessons')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add lesson to module' })
  async addLesson(@Param('moduleId') moduleId: string, @Body() dto: CreateLessonDto) {
    return this.courseService.addLesson(moduleId, dto);
  }
}
