import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index,
} from 'typeorm';

@Entity('enrollments')
export class Enrollment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  learnerId: string;

  @Column()
  @Index()
  courseId: string;

  @Column({ default: 'pending' })
  status: string; // pending, active, completed, cancelled

  @Column('decimal', { precision: 5, scale: 2, default: 0 })
  progress: number; // 0-100

  @Column({ nullable: true })
  completedAt: Date;

  @Column('simple-json', { nullable: true })
  completedLessons: string[];

  @Column({ nullable: true })
  lastAccessedLessonId: string;

  @Column({ nullable: true })
  lastAccessedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
