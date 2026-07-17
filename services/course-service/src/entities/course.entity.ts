import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
  OneToMany, Index,
} from 'typeorm';
import { Module } from './module.entity';

@Entity('courses')
export class Course {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  title: string;

  @Column({ unique: true })
  @Index()
  slug: string;

  @Column('text')
  description: string;

  @Column({ nullable: true })
  shortDescription: string;

  @Column()
  instructorId: string;

  @Column({ nullable: true })
  thumbnail: string;

  @Column({ nullable: true })
  previewVideo: string;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  price: number;

  @Column({ default: 'USD' })
  currency: string;

  @Column({ default: 'draft' })
  status: string;

  @Column({ nullable: true })
  category: string;

  @Column('simple-array', { nullable: true })
  tags: string[];

  @Column({ default: 'beginner' })
  level: string;

  @Column({ nullable: true })
  language: string;

  @Column({ nullable: true })
  duration: string;

  @Column('simple-array', { nullable: true })
  requirements: string[];

  @Column('simple-array', { nullable: true })
  learningOutcomes: string[];

  @Column({ default: 0 })
  enrollmentCount: number;

  @Column('decimal', { precision: 3, scale: 2, default: 0 })
  rating: number;

  @Column({ default: 0 })
  reviewCount: number;

  @OneToMany(() => Module, (module) => module.course, { cascade: true })
  modules: Module[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
