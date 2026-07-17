import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserProfile } from '../entities/user-profile.entity';

@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(UserProfile)
    private readonly repo: Repository<UserProfile>,
  ) {}

  async create(data: Partial<UserProfile>): Promise<UserProfile> {
    const profile = this.repo.create(data);
    return this.repo.save(profile);
  }

  async findById(id: string): Promise<UserProfile | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<UserProfile | null> {
    return this.repo.findOne({ where: { email } });
  }

  async findAll(page = 1, limit = 20): Promise<{ data: UserProfile[]; total: number }> {
    const [data, total] = await this.repo.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    return { data, total };
  }

  async findByRole(role: string, page = 1, limit = 20): Promise<{ data: UserProfile[]; total: number }> {
    const [data, total] = await this.repo.findAndCount({
      where: { role },
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    return { data, total };
  }

  async update(id: string, data: Partial<UserProfile>): Promise<UserProfile | null> {
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
