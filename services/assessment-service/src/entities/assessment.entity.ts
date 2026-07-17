import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('assessments')
export class Assessment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  courseId: string;

  @Column({ nullable: true })
  moduleId: string;

  @Column()
  title: string;

  @Column('text', { nullable: true })
  description: string;

  @Column({ default: 'quiz' })
  type: string; // quiz, assignment

  @Column({ default: 60 })
  duration: number; // minutes

  @Column({ default: 70 })
  passingScore: number; // percentage

  @Column({ default: 100 })
  maxScore: number;

  @Column({ default: 1 })
  maxAttempts: number;

  @Column({ default: true })
  isActive: boolean;

  @Column('simple-json', { nullable: true })
  questions: any[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('submissions')
export class Submission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  assessmentId: string;

  @Column()
  @Index()
  learnerId: string;

  @Column()
  courseId: string;

  @Column('simple-json', { nullable: true })
  answers: any[];

  @Column('decimal', { precision: 5, scale: 2, nullable: true })
  score: number;

  @Column({ default: 'submitted' })
  status: string; // submitted, grading, graded

  @Column({ nullable: true })
  feedback: string;

  @Column({ nullable: true })
  gradedAt: Date;

  @Column({ nullable: true })
  startedAt: Date;

  @Column({ nullable: true })
  submittedAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
