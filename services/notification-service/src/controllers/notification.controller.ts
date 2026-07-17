import {
  Controller,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { NotificationService } from '../services/notification.service';

@ApiTags('Notifications')
@Controller()
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  @ApiOperation({ summary: 'Get all notifications (admin)' })
  @ApiResponse({ status: 200, description: 'All notifications list' })
  async getAllNotifications(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.notificationService.getAllNotifications(page || 1, limit || 20);
  }

  @Get('user/:recipientId')
  @ApiOperation({ summary: 'Get notifications for a specific user' })
  @ApiResponse({ status: 200, description: 'User notifications list' })
  async getUserNotifications(@Param('recipientId') recipientId: string) {
    return this.notificationService.getNotificationsByRecipient(recipientId);
  }
}
