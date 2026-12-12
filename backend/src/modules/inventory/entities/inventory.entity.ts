import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
  OneToMany,
} from 'typeorm';
import { Pharmacy } from '../../pharmacies/entities/pharmacy.entity';
import { Medicine } from '../../medicines/entities/medicine.entity';
import { Batch } from './batch.entity';

@Entity('inventory')
@Unique(['pharmacyId', 'medicineId'])
@Index(['pharmacyId'])
@Index(['medicineId'])
@Index(['quantityOnHand'])
export class Inventory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Pharmacy, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pharmacyId' })
  pharmacy: Pharmacy;

  @Column({ name: 'pharmacyId' })
  pharmacyId: string;

  @ManyToOne(() => Medicine, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'medicineId' })
  medicine: Medicine;

  @Column({ name: 'medicineId' })
  medicineId: string;

  @Column({ name: 'quantityOnHand', type: 'int', default: 0 })
  quantityOnHand: number;

  @Column({ name: 'low_stock_threshold', type: 'int', default: 10 })
  lowStockThreshold: number;

  @CreateDateColumn({ name: 'createdAt' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Batch, (batch) => batch.inventory)
  batches: Batch[];
}