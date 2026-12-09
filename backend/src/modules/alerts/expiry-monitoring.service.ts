import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Batch } from '../inventory/entities/batch.entity';
import { StockAlert } from '../alerts/entities/stock-alert.entity';
import { AlertType } from '../alerts/entities/stock-alert.entity';
import { Inventory } from '../inventory/entities/inventory.entity';

@Injectable()
export class ExpiryMonitoringService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(StockAlert)
    private stockAlertRepository: Repository<StockAlert>,
    @InjectRepository(Inventory)
    private inventoryRepository: Repository<Inventory>,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async checkExpiringBatches(): Promise<void> {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 30);

    const expiringBatches = await this.batchRepository
      .createQueryBuilder('batch')
      .leftJoinAndSelect('batch.inventory', 'inventory')
      .leftJoinAndSelect('inventory.medicine', 'medicine')
      .leftJoinAndSelect('inventory.pharmacy', 'pharmacy')
      .where('batch.expiryDate <= :expiryDate', { expiryDate })
      .andWhere('batch.quantity > 0')
      .andWhere('pharmacy.isActive = :isActive', { isActive: true })
      .getMany();

    for (const batch of expiringBatches) {
      const existing = await this.stockAlertRepository.findOne({
        where: {
          inventoryId: batch.inventoryId,
          alertType: AlertType.EXPIRY,
          isResolved: false,
        },
      });

      if (!existing) {
        const daysUntilExpiry = Math.ceil(
          (batch.expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
        );
        const alert = this.stockAlertRepository.create({
          pharmacyId: batch.inventory.pharmacyId,
          inventoryId: batch.inventoryId,
          alertType: AlertType.EXPIRY,
          message: `Expiring soon: ${batch.inventory.medicine?.brand_name || batch.inventory.medicineId} (Batch: ${batch.batchNumber}) expires in ${daysUntilExpiry} days`,
        });
        await this.stockAlertRepository.save(alert);
      }
    }

    console.log(`Expiry check completed. Found ${expiringBatches.length} expiring batches.`);
  }
}