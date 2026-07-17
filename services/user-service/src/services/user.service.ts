import { Injectable, NotFoundException, Logger, OnModuleInit } from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository';
import { RabbitMQService } from './rabbitmq.service';
import { CreateUserProfileDto, UpdateUserProfileDto } from '../dto/user.dto';

@Injectable()
export class UserService implements OnModuleInit {
  private readonly logger = new Logger(UserService.name);

  constructor(
    private readonly userRepository: UserRepository,
    private readonly rabbitMQService: RabbitMQService,
  ) {}

  async onModuleInit() {
    // Subscribe to user.registered events from Auth Service
    await this.rabbitMQService.subscribe(
      'user_queue',
      'user.registered',
      async (data) => {
        this.logger.log(`Received user.registered event for: ${data.email}`);
        await this.createProfile({
          id: data.userId,
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          role: data.role,
        });
      },
    );
  }

  async createProfile(dto: CreateUserProfileDto) {
    const existing = await this.userRepository.findById(dto.id);
    if (existing) return existing;

    const profile = await this.userRepository.create({
      id: dto.id,
      email: dto.email,
      firstName: dto.firstName,
      lastName: dto.lastName,
      role: dto.role || 'learner',
    });

    this.logger.log(`Profile created for: ${dto.email}`);
    return profile;
  }

  async getProfile(id: string) {
    const profile = await this.userRepository.findById(id);
    if (!profile) throw new NotFoundException('User profile not found');
    return profile;
  }

  async getAllProfiles(page = 1, limit = 20) {
    const { data, total } = await this.userRepository.findAll(page, limit);
    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getInstructors(page = 1, limit = 20) {
    return this.userRepository.findByRole('instructor', page, limit);
  }

  async updateProfile(id: string, dto: UpdateUserProfileDto) {
    const existing = await this.userRepository.findById(id);
    if (!existing) throw new NotFoundException('User profile not found');

    return this.userRepository.update(id, dto);
  }

  async deleteProfile(id: string) {
    const existing = await this.userRepository.findById(id);
    if (!existing) throw new NotFoundException('User profile not found');
    await this.userRepository.delete(id);
    return { message: 'Profile deleted successfully' };
  }
}
