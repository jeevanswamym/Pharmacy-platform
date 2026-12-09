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
@Index(['pharmacyId'])
@Index(['inventoryId'])
@Index(['alertType'])
@Index(['isResolved'])
@Index(['createdAt'])
export class StockAlert {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Pharmacy, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pharmacyId' })
  pharmacy: Pharmacy;

  @Column({ name: 'pharmacyId' })
  pharmacyId: string;

  @ManyToOne(() => Inventory, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'inventoryId' })
  inventory: Inventory;

  @Column({ name: 'inventoryId' })
  inventoryId: string;

  @Column({
    name: 'alertType',
    type: 'enum',
    enum: AlertType,
  })
  alertType: AlertType;

  @Column('text')
  message: string;

  @Column({ name: 'isResolved', default: false })
  isResolved: boolean;

  @CreateDateColumn({ name: 'createdAt' })
  createdAt: Date;
}