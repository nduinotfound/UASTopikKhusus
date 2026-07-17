import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../services/auth.service';
import { AuthRepository } from '../repositories/auth.repository';
import { RedisService } from '../services/redis.service';
import { RabbitMQService } from '../services/rabbitmq.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ConflictException, UnauthorizedException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;
  let authRepository: jest.Mocked<AuthRepository>;
  let redisService: jest.Mocked<RedisService>;
  let rabbitMQService: jest.Mocked<RabbitMQService>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: AuthRepository,
          useValue: {
            createUser: jest.fn(),
            findByEmail: jest.fn(),
            findById: jest.fn(),
            updateLastLogin: jest.fn(),
            saveRefreshToken: jest.fn(),
            findRefreshToken: jest.fn(),
            revokeRefreshToken: jest.fn(),
            revokeAllUserTokens: jest.fn(),
          },
        },
        {
          provide: RedisService,
          useValue: {
            setOtp: jest.fn(),
            getOtp: jest.fn(),
            deleteOtp: jest.fn(),
            setSession: jest.fn(),
            getSession: jest.fn(),
            deleteSession: jest.fn(),
            cacheLogin: jest.fn(),
            getCachedLogin: jest.fn(),
            invalidateLoginCache: jest.fn(),
            checkRateLimit: jest.fn().mockResolvedValue(true),
          },
        },
        {
          provide: RabbitMQService,
          useValue: {
            publish: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('mock-jwt-token'),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue('test-secret'),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    authRepository = module.get(AuthRepository);
    redisService = module.get(RedisService);
    rabbitMQService = module.get(RabbitMQService);
    jwtService = module.get(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should throw ConflictException if email exists', async () => {
      authRepository.findByEmail.mockResolvedValue({ id: '1' } as any);
      await expect(
        service.register({
          email: 'test@test.com',
          password: 'password',
          firstName: 'Test',
          lastName: 'User',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should create user and publish event', async () => {
      authRepository.findByEmail.mockResolvedValue(null);
      authRepository.createUser.mockResolvedValue({
        id: 'user-1',
        email: 'test@test.com',
        role: 'learner',
      } as any);
      authRepository.saveRefreshToken.mockResolvedValue({} as any);

      const result = await service.register({
        email: 'test@test.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      });

      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(rabbitMQService.publish).toHaveBeenCalledWith(
        'user.registered',
        expect.objectContaining({ email: 'test@test.com' }),
      );
    });
  });

  describe('login', () => {
    it('should throw UnauthorizedException for invalid email', async () => {
      authRepository.findByEmail.mockResolvedValue(null);
      redisService.getCachedLogin.mockResolvedValue(null);

      await expect(
        service.login({ email: 'bad@test.com', password: 'password' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('logout', () => {
    it('should revoke tokens and clear session', async () => {
      await service.logout('user-1');
      expect(authRepository.revokeAllUserTokens).toHaveBeenCalledWith('user-1');
      expect(redisService.deleteSession).toHaveBeenCalledWith('user-1');
    });
  });
});
