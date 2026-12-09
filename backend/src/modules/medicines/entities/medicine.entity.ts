import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
  OneToMany,
} from 'typeorm';
import { Inventory } from '../../inventory/entities/inventory.entity';

@Entity('medicines')
@Index(['generic_name'])
@Index(['brand_name'])
@Index(['requires_rx'])
export class Medicine {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'brand_name', length: 255 })
  brandName: string;

  @Column({ name: 'generic_name', length: 255 })
  genericName: string;

  @Column({ length: 255, nullable: true })
  manufacturer: string;

  @Column({ length: 50, nullable: true })
  form: string;

  @Column({ length: 50, nullable: true })
  strength: string;

  @Column({ name: 'requires_rx', default: false })
  requiresRx: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => Inventory, (inventory) => inventory.medicine)
  inventory: Inventory[];
}