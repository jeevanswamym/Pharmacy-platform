import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { Exclude } from 'class-transformer';

@Entity('customers')
@Index(['email'], { unique: true })
@Index(['phone'], { unique: true })
export class Customer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  full_name: string;

  @Column({ length: 255 })
  email: string;

  @Column({ length: 20 })
  phone: string;

  @Column({ name: 'password_hash', select: false })
  @Exclude()
  passwordHash: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}