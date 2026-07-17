import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqp from 'amqplib';

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private connection: amqp.Connection;
  private channel: amqp.Channel;
  private readonly logger = new Logger(RabbitMQService.name);
  private readonly exchange = 'smartlearn_exchange';

  constructor(private readonly configService: ConfigService) {}
  async onModuleInit() { await this.connect(); }
  async onModuleDestroy() { await this.channel?.close(); await this.connection?.close(); }

  private async connect() {
    try {
      this.connection = await amqp.connect(this.configService.get('RABBITMQ_URL', 'amqp://localhost:5672'));
      this.channel = await this.connection.createChannel();
      await this.channel.assertExchange(this.exchange, 'topic', { durable: true });
      this.logger.log('RabbitMQ connected');
    } catch (e) {
      this.logger.error('RabbitMQ connection failed', e);
      setTimeout(() => this.connect(), 5000);
    }
  }

  async publish(routingKey: string, message: any) {
    if (!this.channel) await this.connect();
    this.channel.publish(this.exchange, routingKey, Buffer.from(JSON.stringify(message)), { persistent: true });
  }

  async subscribe(queue: string, routingKey: string, handler: (msg: any) => Promise<void>) {
    if (!this.channel) await this.connect();
    await this.channel.assertQueue(queue, { durable: true });
    await this.channel.bindQueue(queue, this.exchange, routingKey);
    this.channel.consume(queue, async (msg) => {
      if (msg) {
        try { await handler(JSON.parse(msg.content.toString())); this.channel.ack(msg); }
        catch (e) { this.logger.error('Message processing error', e); this.channel.nack(msg, false, true); }
      }
    });
  }
}
