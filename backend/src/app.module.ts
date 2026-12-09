import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './modules/auth/auth.module';
import { MedicinesModule } from './modules/medicines/medicines.module';
import { PharmaciesModule } from './modules/pharmacies/pharmacies.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { AlertsModule } from './modules/alerts/alerts.module';
import { Customer } from './modules/auth/entities/customer.entity';
import { Pharmacist } from './modules/auth/entities/pharmacist.entity';
import { Pharmacy } from './modules/pharmacies/entities/pharmacy.entity';
import { Medicine } from './modules/medicines/entities/medicine.entity';
import { Inventory } from './modules/inventory/entities/inventory.entity';
import { Batch } from './modules/inventory/entities/batch.entity';
import { StockAlert } from './modules/alerts/entities/stock-alert.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DATABASE_HOST'),
        port: configService.get('DATABASE_PORT'),
        username: configService.get('DATABASE_USERNAME'),
        password: configService.get('DATABASE_PASSWORD'),
        database: configService.get('DATABASE_NAME'),
        entities: [
          Customer,
          Pharmacist,
          Pharmacy,
          Medicine,
          Inventory,
          Batch,
          StockAlert,
        ],
        synchronize: false,
        logging: configService.get('NODE_ENV') === 'development',
        migrations: ['src/database/migrations/*.ts'],
        migrationsTableName: 'migrations',
      }),
      inject: [ConfigService],
    }),
    ScheduleModule.forRoot(),
    AuthModule,
    MedicinesModule,
    PharmaciesModule,
    InventoryModule,
    AlertsModule,
  ],
})
export class AppModule {}