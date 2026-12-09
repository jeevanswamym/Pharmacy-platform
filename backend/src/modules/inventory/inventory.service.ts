import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Inventory } from './entities/inventory.entity';
import { Batch } from './entities/batch.entity';
import { StockAlert } from '../alerts/entities/stock-alert.entity';
import { AlertType } from '../alerts/entities/stock-alert.entity';
import { CreateBatchDto } from './dto/create-batch.dto';
import { UpdateBatchDto } from './dto/update-batch.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Inventory)
    private inventoryRepository: Repository<Inventory>,
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(StockAlert)
    private stockAlertRepository: Repository<StockAlert>,
  ) {}

  async findByPharmacy(pharmacyId: string): Promise<Inventory[]> {
    return this.inventoryRepository.find({
      where: { pharmacyId },
      relations: ['medicine', 'batches'],
      order: { medicine: { generic_name: 'ASC' } },
    });
  }

  async findOne(id: string): Promise<Inventory | null> {
    return this.inventoryRepository.findOne({
      where: { id },
      relations: ['medicine', 'batches', 'pharmacy'],
    });
  }

  async updateQuantity(inventoryId: string, quantityChange: number): Promise<Inventory> {
    const inventory = await this.inventoryRepository.findOne({
      where: { id: inventoryId },
      relations: ['pharmacy', 'medicine'],
    });
    if (!inventory) {
      throw new Error('Inventory not found');
    }

    inventory.quantityOnHand += quantityChange;
    if (inventory.quantityOnHand < 0) {
      inventory.quantityOnHand = 0;
    }

    const saved = await this.inventoryRepository.save(inventory);
    await this.checkLowStock(saved);
    return saved;
  }

  async updateInventory(inventoryId: string, dto: UpdateInventoryDto): Promise<Inventory | null> {
    await this.inventoryRepository.update(inventoryId, dto);
    const inventory = await this.findOne(inventoryId);
    if (inventory) {
      await this.checkLowStock(inventory);
    }
    return inventory;
  }

  private async checkLowStock(inventory: Inventory): Promise<void> {
    if (inventory.quantityOnHand < inventory.lowStockThreshold) {
      const existing = await this.stockAlertRepository.findOne({
        where: {
          inventoryId: inventory.id,
          alertType: AlertType.LOW_STOCK,
          isResolved: false,
        },
      });

      if (!existing) {
        const alert = this.stockAlertRepository.create({
          pharmacyId: inventory.pharmacyId,
          inventoryId: inventory.id,
          alertType: AlertType.LOW_STOCK,
          message: `Low stock: ${inventory.medicine?.brand_name || inventory.medicineId} has ${inventory.quantityOnHand} units (threshold: ${inventory.lowStockThreshold})`,
        });
        await this.stockAlertRepository.save(alert);
      }
    } else {
      await this.stockAlertRepository.update(
        {
          inventoryId: inventory.id,
          alertType: AlertType.LOW_STOCK,
          isResolved: false,
        },
        { isResolved: true },
      );
    }
  }

  async createBatch(dto: CreateBatchDto): Promise<Batch> {
    const inventory = await this.inventoryRepository.findOne({
      where: { id: dto.inventoryId },
      relations: ['pharmacy'],
    });
    if (!inventory) {
      throw new Error('Inventory not found');
    }

    const batch = this.batchRepository.create({
      ...dto,
      pharmacyId: inventory.pharmacyId,
    });
    const savedBatch = await this.batchRepository.save(batch);

    inventory.quantityOnHand += dto.quantity;
    await this.inventoryRepository.save(inventory);
    await this.checkLowStock(inventory);

    return savedBatch;
  }

  async updateBatch(batchId: string, dto: UpdateBatchDto): Promise<Batch | null> {
    const batch = await this.batchRepository.findOne({
      where: { id: batchId },
      relations: ['inventory', 'inventory.pharmacy'],
    });
    if (!batch) {
      throw new Error('Batch not found');
    }

    const oldQuantity = batch.quantity;
    Object.assign(batch, dto);
    const savedBatch = await this.batchRepository.save(batch);

    const quantityDiff = (dto.quantity ?? batch.quantity) - oldQuantity;
    if (quantityDiff !== 0) {
      const inventory = await this.inventoryRepository.findOne({
        where: { id: batch.inventoryId },
        relations: ['pharmacy', 'medicine'],
      });
      if (inventory) {
        inventory.quantityOnHand += quantityDiff;
        if (inventory.quantityOnHand < 0) inventory.quantityOnHand = 0;
        await this.inventoryRepository.save(inventory);
        await this.checkLowStock(inventory);
      }
    }

    return savedBatch;
  }

  async getBatchesByInventory(inventoryId: string): Promise<Batch[]> {
    return this.batchRepository.find({
      where: { inventoryId },
      order: { expiryDate: 'ASC' },
    });
  }

  async getExpiringBatches(pharmacyId: string, days: number = 30): Promise<Batch[]> {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + days);

    return this.batchRepository
      .createQueryBuilder('batch')
      .leftJoinAndSelect('batch.inventory', 'inventory')
      .leftJoinAndSelect('inventory.medicine', 'medicine')
      .where('inventory.pharmacyId = :pharmacyId', { pharmacyId })
      .andWhere('batch.expiryDate <= :expiryDate', { expiryDate })
      .andWhere('batch.quantity > 0')
      .orderBy('batch.expiryDate', 'ASC')
      .getMany();
  }

  async checkExpiryAlerts(pharmacyId: string): Promise<StockAlert[]> {
    const expiringBatches = await this.getExpiringBatches(pharmacyId, 30);
    const alerts: StockAlert[] = [];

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
          pharmacyId,
          inventoryId: batch.inventoryId,
          alertType: AlertType.EXPIRY,
          message: `Expiring soon: ${batch.inventory.medicine?.brand_name || batch.inventory.medicineId} (Batch: ${batch.batchNumber}) expires in ${daysUntilExpiry} days`,
        });
        await this.stockAlertRepository.save(alert);
        alerts.push(alert);
      }
    }

    return alerts;
  }
}