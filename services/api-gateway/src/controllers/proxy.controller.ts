import {
  Controller,
  All,
  Req,
  Res,
  UseGuards,
  Logger,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { Request, Response } from 'express';
import { ProxyService } from '../services/proxy.service';

@ApiTags('Gateway')
@Controller()
export class ProxyController {
  private readonly logger = new Logger(ProxyController.name);

  constructor(private readonly proxyService: ProxyService) {}

  // --- Auth routes (public) ---
  @All('auth/*')
  async proxyAuth(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('auth', req, res);
  }

  // --- Protected routes ---
  @All('users/*')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async proxyUsers(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('users', req, res);
  }

  @All('courses')
  async proxyCoursesBase(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('courses', req, res);
  }

  @All('courses/*')
  async proxyCourses(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('courses', req, res);
  }

  @All('enrollments')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async proxyEnrollmentsBase(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('enrollments', req, res);
  }

  @All('enrollments/*')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async proxyEnrollments(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('enrollments', req, res);
  }

  @All('assessments')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async proxyAssessmentsBase(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('assessments', req, res);
  }

  @All('assessments/*')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async proxyAssessments(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('assessments', req, res);
  }

  @All('payments')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async proxyPaymentsBase(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('payments', req, res);
  }

  @All('payments/*')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async proxyPayments(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('payments', req, res);
  }

  @All('certificates')
  async proxyCertificatesBase(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('certificates', req, res);
  }

  @All('certificates/*')
  async proxyCertificates(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('certificates', req, res);
  }

  @All('notifications')
  async proxyNotificationsBase(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('notifications', req, res);
  }

  @All('notifications/*')
  async proxyNotifications(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('notifications', req, res);
  }

  @All('analytics')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async proxyAnalyticsBase(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('analytics', req, res);
  }

  @All('analytics/*')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async proxyAnalytics(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('analytics', req, res);
  }

  private async proxyRequest(service: string, req: Request, res: Response) {
    try {
      const path = req.path.replace(`/api/${service}`, '') || '/';
      const result = await this.proxyService.forward(
        service,
        req.method,
        `/api/${service}${path}`,
        req.body,
        req.headers as Record<string, string>,
        req.query as Record<string, any>,
      );

      if (result?.statusCode && result.statusCode >= 400) {
        return res.status(result.statusCode).json(result);
      }
      return res.json(result);
    } catch (error: any) {
      this.logger.error(`Gateway error for ${service}: ${error.message}`);
      throw new HttpException(
        'Service temporarily unavailable',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }
}
