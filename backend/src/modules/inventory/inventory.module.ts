import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryService } from './inventory.service';
import { InventoryController } from './inventory.controller';
import { Inventory } from './entities/inventory.entity';
import { Batch } from './entities/batch.entity';
import { Pharmacy } from '../pharmacies/entities/pharmacy.entity';
import { Medicine } from '../medicines/entities/medicine.entity';
import { StockAlert } from '../alerts/entities/stock-alert.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Inventory, Batch, Pharmacy, Medicine, StockAlert])],
  controllers: [InventoryController],
  providers: [InventoryService],
  exports: [InventoryService],
})
export class InventoryModule {}