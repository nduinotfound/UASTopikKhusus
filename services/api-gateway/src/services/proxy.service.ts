import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

@Injectable()
export class ProxyService {
  private readonly logger = new Logger(ProxyService.name);
  private readonly serviceUrls: Record<string, string>;

  constructor(private readonly configService: ConfigService) {
    this.serviceUrls = {
      auth: configService.get('AUTH_SERVICE_URL', 'http://localhost:4001'),
      users: configService.get('USER_SERVICE_URL', 'http://localhost:4002'),
      courses: configService.get('COURSE_SERVICE_URL', 'http://localhost:4003'),
      enrollments: configService.get('ENROLLMENT_SERVICE_URL', 'http://localhost:4004'),
      assessments: configService.get('ASSESSMENT_SERVICE_URL', 'http://localhost:4005'),
      payments: configService.get('PAYMENT_SERVICE_URL', 'http://localhost:4006'),
      certificates: configService.get('CERTIFICATE_SERVICE_URL', 'http://localhost:4007'),
      notifications: configService.get('NOTIFICATION_SERVICE_URL', 'http://localhost:4008'),
      analytics: configService.get('ANALYTICS_SERVICE_URL', 'http://localhost:4009'),
    };
  }

  async forward(
    service: string,
    method: string,
    path: string,
    body?: any,
    headers?: Record<string, string>,
    query?: Record<string, any>,
  ): Promise<any> {
    const baseUrl = this.serviceUrls[service];
    if (!baseUrl) {
      throw new Error(`Unknown service: ${service}`);
    }

    const url = `${baseUrl}${path}`;
    this.logger.log(`Proxying ${method.toUpperCase()} ${url}`);

    const config: AxiosRequestConfig = {
      method: method as any,
      url,
      data: body,
      headers: {
        'Content-Type': 'application/json',
        ...(headers?.authorization ? { Authorization: headers.authorization } : {}),
      },
      params: query,
      timeout: 30000,
    };

    try {
      const response: AxiosResponse = await axios(config);
      return response.data;
    } catch (error: any) {
      if (error.response) {
        const { status, data } = error.response;
        this.logger.error(`Service ${service} responded with ${status}`);
        return { statusCode: status, ...data };
      }
      this.logger.error(`Service ${service} unreachable: ${error.message}`);
      throw error;
    }
  }
}
