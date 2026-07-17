import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('certificates')
export class Certificate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  learnerId: string;

  @Column()
  @Index()
  courseId: string;

  @Column({ unique: true })
  @Index()
  certificateNumber: string;

  @Column({ nullable: true })
  courseTitle: string;

  @Column({ nullable: true })
  learnerName: string;

  @Column({ default: 'issued' })
  status: string; // issued, revoked

  @Column({ nullable: true })
  verificationUrl: string;

  @Column('decimal', { precision: 5, scale: 2, nullable: true })
  finalScore: number;

  @Column({ nullable: true })
  issuedAt: Date;

  @Column({ nullable: true })
  revokedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
