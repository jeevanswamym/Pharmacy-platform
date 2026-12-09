import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Pharmacy } from '../../pharmacies/entities/pharmacy.entity';
import { Inventory } from '../../inventory/entities/inventory.entity';

export enum AlertType {
  LOW_STOCK = 'LOW_STOCK',
  EXPIRY = 'EXPIRY',
}

@Entity('stock_alerts')
@Index(['pharmacy_id'])
@Index(['inventory_id'])
@Index(['alert_type'])
@Index(['is_resolved'])
@Index(['created_at'])
export class StockAlert {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Pharmacy, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pharmacy_id' })
  pharmacy: Pharmacy;

  @Column({ name: 'pharmacy_id' })
  pharmacyId: string;

  @ManyToOne(() => Inventory, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'inventory_id' })
  inventory: Inventory;

  @Column({ name: 'inventory_id' })
  inventoryId: string;

  @Column({
    name: 'alert_type',
    type: 'enum',
    enum: AlertType,
  })
  alertType: AlertType;

  @Column('text')
  message: string;

  @Column({ name: 'is_resolved', default: false })
  isResolved: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}