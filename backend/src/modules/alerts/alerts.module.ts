import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertsService } from './alerts.service';
import { AlertsController } from './alerts.controller';
import { ExpiryMonitoringService } from './expiry-monitoring.service';
import { StockAlert } from './entities/stock-alert.entity';
import { Inventory } from '../inventory/entities/inventory.entity';
import { Pharmacy } from '../pharmacies/entities/pharmacy.entity';
import { Batch } from '../inventory/entities/batch.entity';

@Module({
  imports: [TypeOrmModule.forFeature([StockAlert, Inventory, Pharmacy, Batch])],
  controllers: [AlertsController],
  providers: [AlertsService, ExpiryMonitoringService],
  exports: [AlertsService],
})
export class AlertsModule {}