import { Injectable, NotFoundException, Logger, OnModuleInit } from '@nestjs/common';
import { CourseRepository } from '../repositories/course.repository';
import { RedisService } from './redis.service';
import { RabbitMQService } from './rabbitmq.service';
import { CreateCourseDto, UpdateCourseDto, CreateModuleDto, CreateLessonDto } from '../dto/course.dto';

@Injectable()
export class CourseService implements OnModuleInit {
  private readonly logger = new Logger(CourseService.name);

  constructor(
    private readonly courseRepository: CourseRepository,
    private readonly redisService: RedisService,
    private readonly rabbitMQService: RabbitMQService,
  ) {}

  async onModuleInit() {
    await this.rabbitMQService.subscribe('course_queue', 'learner.enrolled', async (data) => {
      this.logger.log(`Learner enrolled in course ${data.courseId}`);
      await this.courseRepository.incrementEnrollment(data.courseId);
      await this.redisService.invalidateCourseCache(data.courseId);
      await this.redisService.invalidateCatalogCache();
    });
  }

  async createCourse(instructorId: string, dto: CreateCourseDto) {
    const slug = dto.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const uniqueSlug = `${slug}-${Date.now().toString(36)}`;

    const course = await this.courseRepository.createCourse({
      ...dto,
      slug: uniqueSlug,
      instructorId,
      status: 'draft',
    });

    await this.rabbitMQService.publish('course.created', {
      courseId: course.id,
      title: course.title,
      instructorId,
      price: course.price,
      timestamp: new Date(),
    });

    await this.redisService.invalidateCatalogCache();
    return course;
  }

  async getCourseById(id: string) {
    const cached = await this.redisService.getCourseCache(id);
    if (cached) return cached;

    const course = await this.courseRepository.findCourseById(id);
    if (!course) throw new NotFoundException('Course not found');

    await this.redisService.setCourseCache(id, course);
    return course;
  }

  async getCourseBySlug(slug: string) {
    return this.courseRepository.findCourseBySlug(slug);
  }

  async getAllCourses(page = 1, limit = 20, filters?: any) {
    const cacheKey = `${page}-${limit}-${JSON.stringify(filters || {})}`;
    const cached = await this.redisService.getCatalogCache(cacheKey);
    if (cached) return cached;

    const result = await this.courseRepository.findAllCourses(page, limit, filters);
    const response = {
      ...result,
      page,
      limit,
      totalPages: Math.ceil(result.total / limit),
    };

    await this.redisService.setCatalogCache(cacheKey, response);
    return response;
  }

  async getPopularCourses() {
    const cached = await this.redisService.getPopularCourses();
    if (cached) return cached;

    const courses = await this.courseRepository.findPopularCourses(10);
    await this.redisService.setPopularCourses(courses);
    return courses;
  }

  async getInstructorCourses(instructorId: string, page = 1, limit = 20) {
    return this.courseRepository.findByInstructor(instructorId, page, limit);
  }

  async updateCourse(id: string, instructorId: string, dto: UpdateCourseDto) {
    const course = await this.courseRepository.findCourseById(id);
    if (!course) throw new NotFoundException('Course not found');
    if (course.instructorId !== instructorId) throw new NotFoundException('Course not found');

    const updated = await this.courseRepository.updateCourse(id, dto);
    await this.redisService.invalidateCourseCache(id);
    await this.redisService.invalidateCatalogCache();
    return updated;
  }

  async deleteCourse(id: string, instructorId: string) {
    const course = await this.courseRepository.findCourseById(id);
    if (!course) throw new NotFoundException('Course not found');
    if (course.instructorId !== instructorId) throw new NotFoundException('Course not found');

    await this.courseRepository.deleteCourse(id);
    await this.redisService.invalidateCourseCache(id);
    await this.redisService.invalidateCatalogCache();
    return { message: 'Course deleted' };
  }

  async addModule(courseId: string, dto: CreateModuleDto) {
    const course = await this.courseRepository.findCourseById(courseId);
    if (!course) throw new NotFoundException('Course not found');

    const module = await this.courseRepository.createModule({ ...dto, courseId });
    await this.redisService.invalidateCourseCache(courseId);
    return module;
  }

  async addLesson(moduleId: string, dto: CreateLessonDto) {
    const module = await this.courseRepository.findModuleById(moduleId);
    if (!module) throw new NotFoundException('Module not found');

    const lesson = await this.courseRepository.createLesson({ ...dto, moduleId });
    await this.redisService.invalidateCourseCache(module.courseId);
    return lesson;
  }
}
