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
@Index(['expiryDate'])
@Index(['inventoryId'])
export class Batch {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Inventory, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'inventoryId' })
  inventory: Inventory;

  @Column({ name: 'inventoryId' })
  inventoryId: string;

  @Column({ name: 'batch_number', length: 100 })
  batchNumber: string;

  @Column({ type: 'int', default: 0 })
  quantity: number;

  @Column({ name: 'expiryDate', type: 'date' })
  expiryDate: Date;

  @CreateDateColumn({ name: 'createdAt' })
  createdAt: Date;
}