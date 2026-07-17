import { Controller, Post, Get, Body } from '@nestjs/common';
import { ContactService } from '../services/contact.service';

@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post()
  async submitContactForm(@Body() body: { name: string; email: string; message: string }) {
    return this.contactService.createMessage(body.name, body.email, body.message);
  }

  @Get()
  async getAllMessages() {
    return this.contactService.getAllMessages();
  }
}
