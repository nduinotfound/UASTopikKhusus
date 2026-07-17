import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn,
} from 'typeorm';
import { Module } from './module.entity';

@Entity('lessons')
export class Lesson {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text', { nullable: true })
  content: string;

  @Column({ nullable: true })
  videoUrl: string;

  @Column({ nullable: true })
  duration: string;

  @Column({ default: 'video' })
  type: string; // video, text, quiz, assignment

  @Column({ default: 0 })
  order: number;

  @Column({ default: false })
  isFreePreview: boolean;

  @Column()
  moduleId: string;

  @ManyToOne(() => Module, (module) => module.lessons, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'moduleId' })
  module: Module;

  @CreateDateColumn()
  createdAt: Date;
}
