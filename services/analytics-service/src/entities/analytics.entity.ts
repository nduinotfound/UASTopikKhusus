import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('course_analytics')
export class CourseAnalytics {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  @Index()
  courseId: string;

  @Column({ nullable: true })
  courseTitle: string;

  @Column({ default: 0 })
  totalEnrollments: number;

  @Column({ default: 0 })
  activeEnrollments: number;

  @Column({ default: 0 })
  completedEnrollments: number;

  @Column('decimal', { precision: 5, scale: 2, default: 0 })
  completionRate: number;

  @Column('decimal', { precision: 5, scale: 2, default: 0 })
  averageScore: number;

  @Column({ default: 0 })
  totalSubmissions: number;

  @Column({ default: 0 })
  certificatesIssued: number;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  totalRevenue: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('learner_analytics')
export class LearnerAnalytics {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  @Index()
  learnerId: string;

  @Column({ nullable: true })
  learnerName: string;

  @Column({ default: 0 })
  coursesEnrolled: number;

  @Column({ default: 0 })
  coursesCompleted: number;

  @Column({ default: 0 })
  totalSubmissions: number;

  @Column('decimal', { precision: 5, scale: 2, default: 0 })
  averageScore: number;

  @Column({ default: 0 })
  certificatesEarned: number;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  totalSpent: number;

  @Column({ nullable: true })
  lastActivityAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('platform_events')
export class PlatformEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  eventType: string;

  @Column({ nullable: true })
  entityId: string;

  @Column({ nullable: true })
  entityType: string;

  @Column('simple-json', { nullable: true })
  metadata: any;

  @CreateDateColumn()
  createdAt: Date;
}
