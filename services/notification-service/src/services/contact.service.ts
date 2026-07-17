import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContactMessage } from '../entities/contact-message.entity';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);
  private transporter: nodemailer.Transporter;

  constructor(
    @InjectRepository(ContactMessage)
    private readonly contactRepository: Repository<ContactMessage>,
    private readonly configService: ConfigService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST'),
      port: this.configService.get<number>('SMTP_PORT'),
      secure: false, // true for 465, false for other ports
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASSWORD'),
      },
    });
  }

  async createMessage(name: string, email: string, message: string) {
    // 1. Save to Database (CRUD)
    const newMsg = this.contactRepository.create({ name, email, message });
    await this.contactRepository.save(newMsg);
    
    this.logger.log(`New contact message saved from ${email}`);

    // 2. Send SMTP Email Notification
    try {
      await this.transporter.sendMail({
        from: `"${name}" <${this.configService.get<string>('SMTP_FROM')}>`,
        to: this.configService.get<string>('SMTP_USER'), // Send to yourself
        replyTo: email,
        subject: `New Contact Message from ${name}`,
        text: `You have received a new message from ${name} (${email}):\n\n${message}`,
        html: `
          <h3>New Contact Message</h3>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Message:</strong></p>
          <p>${message}</p>
        `,
      });
      this.logger.log(`SMTP Email sent successfully for message from ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send SMTP email: ${error.message}`);
      // We don't throw here so the user still gets a success response for saving the message
    }

    return { success: true, message: 'Message received and saved!' };
  }

  async getAllMessages() {
    return this.contactRepository.find({ order: { createdAt: 'DESC' } });
  }
}
