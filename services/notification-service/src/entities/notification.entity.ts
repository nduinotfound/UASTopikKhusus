import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  recipientEmail: string;

  @Column({ nullable: true })
  recipientId: string;

  @Column()
  subject: string;

  @Column('text')
  body: string;

  @Column({ default: 'email' })
  type: string; // email, in-app

  @Column({ default: 'pending' })
  status: string; // pending, sent, failed

  @Column({ nullable: true })
  eventType: string; // user.registered, payment.success, etc.

  @Column({ nullable: true })
  failureReason: string;

  @Column({ nullable: true })
  sentAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
