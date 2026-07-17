import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Course } from '../entities/course.entity';
import { Module } from '../entities/module.entity';
import { Lesson } from '../entities/lesson.entity';

@Injectable()
export class CourseRepository {
  constructor(
    @InjectRepository(Course) private readonly courseRepo: Repository<Course>,
    @InjectRepository(Module) private readonly moduleRepo: Repository<Module>,
    @InjectRepository(Lesson) private readonly lessonRepo: Repository<Lesson>,
  ) {}

  async createCourse(data: Partial<Course>): Promise<Course> {
    const course = this.courseRepo.create(data);
    return this.courseRepo.save(course);
  }

  async findCourseById(id: string): Promise<Course | null> {
    return this.courseRepo.findOne({
      where: { id },
      relations: ['modules', 'modules.lessons'],
    });
  }

  async findCourseBySlug(slug: string): Promise<Course | null> {
    return this.courseRepo.findOne({
      where: { slug },
      relations: ['modules', 'modules.lessons'],
    });
  }

  async findAllCourses(
    page = 1, limit = 20,
    filters?: { category?: string; level?: string; search?: string; status?: string },
  ): Promise<{ data: Course[]; total: number }> {
    const where: any = {};
    if (filters?.category) where.category = filters.category;
    if (filters?.level) where.level = filters.level;
    if (filters?.status) where.status = filters.status;
    if (filters?.search) where.title = ILike(`%${filters.search}%`);

    const pageNum = isNaN(Number(page)) || Number(page) < 1 ? 1 : Number(page);
    const limitNum = isNaN(Number(limit)) || Number(limit) < 1 ? 20 : Number(limit);

    const [data, total] = await this.courseRepo.findAndCount({
      where,
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      order: { createdAt: 'DESC' },
    });
    return { data, total };
  }

  async findByInstructor(instructorId: string, page = 1, limit = 20) {
    const pageNum = isNaN(Number(page)) || Number(page) < 1 ? 1 : Number(page);
    const limitNum = isNaN(Number(limit)) || Number(limit) < 1 ? 20 : Number(limit);

    const [data, total] = await this.courseRepo.findAndCount({
      where: { instructorId },
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      order: { createdAt: 'DESC' },
      relations: ['modules'],
    });
    return { data, total };
  }

  async updateCourse(id: string, data: Partial<Course>): Promise<Course | null> {
    await this.courseRepo.update(id, data);
    return this.findCourseById(id);
  }

  async deleteCourse(id: string): Promise<void> {
    await this.courseRepo.delete(id);
  }

  async incrementEnrollment(id: string): Promise<void> {
    await this.courseRepo.increment({ id }, 'enrollmentCount', 1);
  }

  // Module operations
  async createModule(data: Partial<Module>): Promise<Module> {
    const module = this.moduleRepo.create(data);
    return this.moduleRepo.save(module);
  }

  async findModuleById(id: string): Promise<Module | null> {
    return this.moduleRepo.findOne({ where: { id }, relations: ['lessons'] });
  }

  async deleteModule(id: string): Promise<void> {
    await this.moduleRepo.delete(id);
  }

  // Lesson operations
  async createLesson(data: Partial<Lesson>): Promise<Lesson> {
    const lesson = this.lessonRepo.create(data);
    return this.lessonRepo.save(lesson);
  }

  async findLessonById(id: string): Promise<Lesson | null> {
    return this.lessonRepo.findOne({ where: { id } });
  }

  async deleteLesson(id: string): Promise<void> {
    await this.lessonRepo.delete(id);
  }

  // Popular courses
  async findPopularCourses(limit = 10): Promise<Course[]> {
    return this.courseRepo.find({
      where: { status: 'published' },
      order: { enrollmentCount: 'DESC', rating: 'DESC' },
      take: limit,
    });
  }
}
