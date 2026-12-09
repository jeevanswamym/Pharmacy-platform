import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { Pharmacy } from '../../pharmacies/entities/pharmacy.entity';

export enum PharmacistRole {
  ADMIN = 'ADMIN',
  PHARMACIST = 'PHARMACIST',
  ASSISTANT = 'ASSISTANT',
}

@Entity('pharmacists')
@Index(['email'], { unique: true })
@Index(['license_number'], { unique: true })
export class Pharmacist {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Pharmacy, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'pharmacy_id' })
  pharmacy: Pharmacy;

  @Column({ name: 'pharmacy_id' })
  pharmacyId: string;

  @Column({ length: 255 })
  full_name: string;

  @Column({ name: 'license_number', length: 100 })
  licenseNumber: string;

  @Column({ length: 255 })
  email: string;

  @Column({ name: 'password_hash', select: false })
  @Exclude()
  passwordHash: string;

  @Column({
    type: 'enum',
    enum: PharmacistRole,
    default: PharmacistRole.PHARMACIST,
  })
  role: PharmacistRole;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}