import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StockAlert } from './entities/stock-alert.entity';
import { AlertType } from './entities/stock-alert.entity';

@Injectable()
export class AlertsService {
  constructor(
    @InjectRepository(StockAlert)
    private stockAlertRepository: Repository<StockAlert>,
  ) {}

  async findByPharmacy(
    pharmacyId: string,
    type?: AlertType,
    resolved?: boolean,
  ): Promise<StockAlert[]> {
    const query = this.stockAlertRepository
      .createQueryBuilder('alert')
      .leftJoinAndSelect('alert.inventory', 'inventory')
      .leftJoinAndSelect('inventory.medicine', 'medicine')
      .where('alert.pharmacyId = :pharmacyId', { pharmacyId })
      .orderBy('alert.createdAt', 'DESC');

    if (type) {
      query.andWhere('alert.alertType = :type', { type });
    }

    if (resolved !== undefined) {
      query.andWhere('alert.isResolved = :resolved', { resolved });
    }

    return query.getMany();
  }

  async findOne(id: string): Promise<StockAlert | null> {
    return this.stockAlertRepository.findOne({
      where: { id },
      relations: ['inventory', 'inventory.medicine', 'pharmacy'],
    });
  }

  async resolve(id: string): Promise<StockAlert | null> {
    await this.stockAlertRepository.update(id, { isResolved: true });
    return this.findOne(id);
  }

  async getUnresolvedCount(pharmacyId: string): Promise<{ lowStock: number; expiry: number }> {
    const [lowStock, expiry] = await Promise.all([
      this.stockAlertRepository.count({
        where: { pharmacyId, alertType: AlertType.LOW_STOCK, isResolved: false },
      }),
      this.stockAlertRepository.count({
        where: { pharmacyId, alertType: AlertType.EXPIRY, isResolved: false },
      }),
    ]);

    return { lowStock, expiry };
  }
}