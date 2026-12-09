import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Inventory } from './inventory.entity';

@Entity('batches')
@Index(['expiry_date'])
@Index(['inventory_id'])
export class Batch {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Inventory, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'inventory_id' })
  inventory: Inventory;

  @Column({ name: 'inventory_id' })
  inventoryId: string;

  @Column({ name: 'batch_number', length: 100 })
  batchNumber: string;

  @Column({ type: 'int', default: 0 })
  quantity: number;

  @Column({ name: 'expiry_date', type: 'date' })
  expiryDate: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}