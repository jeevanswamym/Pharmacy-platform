import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Customer } from '../modules/auth/entities/customer.entity';
import { Pharmacist } from '../modules/auth/entities/pharmacist.entity';
import { Pharmacy } from '../modules/pharmacies/entities/pharmacy.entity';
import { Medicine } from '../modules/medicines/entities/medicine.entity';
import { Inventory } from '../modules/inventory/entities/inventory.entity';
import { Batch } from '../modules/inventory/entities/batch.entity';
import { StockAlert } from '../modules/alerts/entities/stock-alert.entity';

export const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  username: process.env.DATABASE_USERNAME || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'pharmacy_db',
  entities: [
    Customer,
    Pharmacist,
    Pharmacy,
    Medicine,
    Inventory,
    Batch,
    StockAlert,
  ],
  migrations: ['src/database/migrations/*.ts'],
  migrationsTableName: 'migrations',
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
});