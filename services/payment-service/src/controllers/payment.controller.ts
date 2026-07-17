import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PaymentService } from '../services/payment.service';
import { CreatePaymentDto, PaymentResponseDto } from '../dto/payment.dto';

@ApiTags('Payments')
@Controller()
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new payment' })
  @ApiResponse({ status: 201, description: 'Payment created', type: PaymentResponseDto })
  @ApiResponse({ status: 400, description: 'Course already purchased' })
  async createPayment(@Body() dto: CreatePaymentDto) {
    return this.paymentService.createPayment(dto);
  }

  @Post(':id/process')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Process a pending payment' })
  @ApiResponse({ status: 200, description: 'Payment processed' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  async processPayment(@Param('id') id: string) {
    return this.paymentService.processPayment(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get payment by ID' })
  @ApiResponse({ status: 200, description: 'Payment details', type: PaymentResponseDto })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  async getPaymentById(@Param('id') id: string) {
    return this.paymentService.getPaymentById(id);
  }

  @Get('user/:learnerId')
  @ApiOperation({ summary: 'Get all payments for a user' })
  @ApiResponse({ status: 200, description: 'User payments list' })
  async getUserPayments(@Param('learnerId') learnerId: string) {
    return this.paymentService.getUserPayments(learnerId);
  }

  @Get('check/:learnerId/:courseId')
  @ApiOperation({ summary: 'Check if a user has paid for a course' })
  @ApiResponse({ status: 200, description: 'Payment status' })
  async checkPaymentStatus(
    @Param('learnerId') learnerId: string,
    @Param('courseId') courseId: string,
  ) {
    return this.paymentService.checkPaymentStatus(learnerId, courseId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all payments (admin)' })
  @ApiResponse({ status: 200, description: 'All payments list' })
  async getAllPayments(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.paymentService.getAllPayments(page || 1, limit || 20);
  }
}
