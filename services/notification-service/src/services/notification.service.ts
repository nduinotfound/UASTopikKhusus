import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '../entities/notification.entity';
import { RabbitMQService } from './rabbitmq.service';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class NotificationService implements OnModuleInit {
  private readonly logger = new Logger(NotificationService.name);
  private transporter: nodemailer.Transporter;

  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
    private readonly rabbitMQService: RabbitMQService,
    private readonly configService: ConfigService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST'),
      port: this.configService.get<number>('SMTP_PORT'),
      secure: false,
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASSWORD'),
      },
    });
  }

  async onModuleInit() {
    await this.subscribeToEvents();
  }

  private async subscribeToEvents() {
    // User registered -> Send welcome email
    await this.rabbitMQService.subscribe('notification_user_registered', 'user.registered', async (data) => {
      this.logger.log(`User registered: ${data.email}`);
      await this.sendNotification({
        recipientEmail: data.email,
        recipientId: data.userId,
        subject: `Welcome to SmartLearn, ${data.firstName}!`,
        body: `Hi ${data.firstName} ${data.lastName},\n\nWelcome to SmartLearn! Your account has been created successfully.\n\nYour OTP for email verification: ${data.otp}\n\nStart exploring courses today!`,
        eventType: 'user.registered',
      });
    });

    // Payment success
    await this.rabbitMQService.subscribe('notification_payment_success', 'payment.success', async (data) => {
      this.logger.log(`Payment success notification: ${data.paymentId}`);
      await this.sendNotification({
        recipientId: data.learnerId,
        recipientEmail: data.email || 'learner@smartlearn.com',
        subject: 'Payment Successful - SmartLearn',
        body: `Your payment of ${data.amount} ${data.currency || 'USD'} has been processed successfully.\n\nPayment ID: ${data.paymentId}\nCourse ID: ${data.courseId}\n\nYou can now access your course!`,
        eventType: 'payment.success',
      });
    });

    // Payment failed
    await this.rabbitMQService.subscribe('notification_payment_failed', 'payment.failed', async (data) => {
      this.logger.log(`Payment failed notification: ${data.paymentId}`);
      await this.sendNotification({
        recipientId: data.learnerId,
        recipientEmail: data.email || 'learner@smartlearn.com',
        subject: 'Payment Failed - SmartLearn',
        body: `Unfortunately, your payment could not be processed.\n\nReason: ${data.reason}\nPlease try again or contact support.`,
        eventType: 'payment.failed',
      });
    });

    // Learner enrolled
    await this.rabbitMQService.subscribe('notification_learner_enrolled', 'learner.enrolled', async (data) => {
      this.logger.log(`Enrollment notification: ${data.learnerId}`);
      await this.sendNotification({
        recipientId: data.learnerId,
        recipientEmail: data.email || 'learner@smartlearn.com',
        subject: 'Course Enrollment Confirmed - SmartLearn',
        body: `You have been successfully enrolled in the course!\n\nCourse ID: ${data.courseId}\n\nStart learning now!`,
        eventType: 'learner.enrolled',
      });
    });

    // Certificate issued
    await this.rabbitMQService.subscribe('notification_certificate_issued', 'certificate.issued', async (data) => {
      this.logger.log(`Certificate issued notification: ${data.certificateId}`);
      await this.sendNotification({
        recipientId: data.learnerId,
        recipientEmail: data.email || 'learner@smartlearn.com',
        subject: 'Certificate Issued - SmartLearn',
        body: `Congratulations! You have earned a certificate!\n\nCertificate URL: ${data.certificateUrl}\n\nShare your achievement with the world!`,
        eventType: 'certificate.issued',
      });
    });

    // Quiz graded
    await this.rabbitMQService.subscribe('notification_quiz_graded', 'quiz.graded', async (data) => {
      this.logger.log(`Quiz graded notification: learner ${data.learnerId}`);
      await this.sendNotification({
        recipientId: data.learnerId,
        recipientEmail: data.email || 'learner@smartlearn.com',
        subject: `Quiz Results - ${data.passed ? 'Passed!' : 'Keep Trying!'}`,
        body: `Your quiz has been graded.\n\nScore: ${data.score}/${data.maxScore}\nStatus: ${data.passed ? 'PASSED ✅' : 'FAILED ❌'}\n\n${data.passed ? 'Great job!' : 'Don\'t give up, try again!'}`,
        eventType: 'quiz.graded',
      });
    });

    this.logger.log('Notification service subscribed to all events');
  }

  private async sendNotification(data: {
    recipientEmail: string;
    recipientId?: string;
    subject: string;
    body: string;
    eventType: string;
  }) {
    // Save to database
    const notification = this.notificationRepo.create({
      recipientEmail: data.recipientEmail,
      recipientId: data.recipientId,
      subject: data.subject,
      body: data.body,
      eventType: data.eventType,
      type: 'email',
      status: 'pending',
    });
    await this.notificationRepo.save(notification);

    // Attempt to send email
    try {
      await this.transporter.sendMail({
        from: `"SmartLearn" <${this.configService.get<string>('SMTP_FROM', 'noreply@smartlearn.com')}>`,
        to: data.recipientEmail,
        subject: data.subject,
        text: data.body,
        html: `<div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #8b5cf6;">${data.subject}</h2>
          <p style="white-space: pre-line;">${data.body}</p>
          <hr style="border-color: #e5e7eb;" />
          <p style="color: #9ca3af; font-size: 12px;">SmartLearn - Smart Learning Management Platform</p>
        </div>`,
      });

      await this.notificationRepo.update(notification.id, {
        status: 'sent',
        sentAt: new Date(),
      });

      this.logger.log(`Email sent to ${data.recipientEmail}: ${data.subject}`);

      // Publish email.sent event
      await this.rabbitMQService.publish('email.sent', {
        notificationId: notification.id,
        recipientEmail: data.recipientEmail,
        subject: data.subject,
        template: data.eventType,
        timestamp: new Date(),
      });
    } catch (error) {
      this.logger.error(`Failed to send email to ${data.recipientEmail}: ${error.message}`);
      await this.notificationRepo.update(notification.id, {
        status: 'failed',
        failureReason: error.message,
      });
    }
  }

  async getAllNotifications(page = 1, limit = 20) {
    const [data, total] = await this.notificationRepo.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getNotificationsByRecipient(recipientId: string) {
    return this.notificationRepo.find({
      where: { recipientId },
      order: { createdAt: 'DESC' },
    });
  }
}
