import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserCredential } from '../entities/user-credential.entity';
import { RefreshToken } from '../entities/refresh-token.entity';

@Injectable()
export class AuthRepository {
  constructor(
    @InjectRepository(UserCredential)
    private readonly userCredentialRepo: Repository<UserCredential>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepo: Repository<RefreshToken>,
  ) {}

  async createUser(data: Partial<UserCredential>): Promise<UserCredential> {
    const user = this.userCredentialRepo.create(data);
    return this.userCredentialRepo.save(user);
  }

  async findByEmail(email: string): Promise<UserCredential | null> {
    return this.userCredentialRepo.findOne({ where: { email } });
  }

  async findById(id: string): Promise<UserCredential | null> {
    return this.userCredentialRepo.findOne({ where: { id } });
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.userCredentialRepo.update(id, { lastLoginAt: new Date() });
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.userCredentialRepo.update(id, { passwordHash });
  }

  async verifyEmail(id: string): Promise<void> {
    await this.userCredentialRepo.update(id, { isEmailVerified: true });
  }

  async saveRefreshToken(data: Partial<RefreshToken>): Promise<RefreshToken> {
    const token = this.refreshTokenRepo.create(data);
    return this.refreshTokenRepo.save(token);
  }

  async findRefreshToken(token: string): Promise<RefreshToken | null> {
    return this.refreshTokenRepo.findOne({
      where: { token, isRevoked: false },
      relations: ['user'],
    });
  }

  async revokeRefreshToken(token: string): Promise<void> {
    await this.refreshTokenRepo.update({ token }, { isRevoked: true });
  }

  async revokeAllUserTokens(userId: string): Promise<void> {
    await this.refreshTokenRepo.update({ userId }, { isRevoked: true });
  }
}
