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

  async onModuleInit() {
    await this.connect();
  }

  async onModuleDestroy() {
    await this.channel?.close();
    await this.connection?.close();
  }

  private async connect(): Promise<void> {
    try {
      const url = this.configService.get<string>('RABBITMQ_URL', 'amqp://localhost:5672');
      this.connection = await amqp.connect(url);
      this.channel = await this.connection.createChannel();
      await this.channel.assertExchange(this.exchange, 'topic', { durable: true });
      this.logger.log('RabbitMQ connected');
    } catch (error) {
      this.logger.error('Failed to connect to RabbitMQ', error);
      setTimeout(() => this.connect(), 5000);
    }
  }

  async publish(routingKey: string, message: any): Promise<void> {
    if (!this.channel) await this.connect();
    this.channel.publish(this.exchange, routingKey, Buffer.from(JSON.stringify(message)), { persistent: true });
    this.logger.log(`Published: ${routingKey}`);
  }

  async subscribe(queue: string, routingKey: string, handler: (msg: any) => Promise<void>): Promise<void> {
    if (!this.channel) await this.connect();
    await this.channel.assertQueue(queue, { durable: true });
    await this.channel.bindQueue(queue, this.exchange, routingKey);
    this.channel.consume(queue, async (msg) => {
      if (msg) {
        try {
          await handler(JSON.parse(msg.content.toString()));
          this.channel.ack(msg);
        } catch (error) {
          this.logger.error(`Error processing message`, error);
          this.channel.nack(msg, false, true);
        }
      }
    });
    this.logger.log(`Subscribed: ${routingKey} -> ${queue}`);
  }
}
