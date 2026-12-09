import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Pharmacy } from './entities/pharmacy.entity';
import { Inventory } from '../inventory/entities/inventory.entity';
import { CreatePharmacyDto } from './dto/create-pharmacy.dto';
import { UpdatePharmacyDto } from './dto/update-pharmacy.dto';

const EARTH_RADIUS_KM = 6371;

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

@Injectable()
export class PharmaciesService {
  constructor(
    @InjectRepository(Pharmacy)
    private pharmacyRepository: Repository<Pharmacy>,
    @InjectRepository(Inventory)
    private inventoryRepository: Repository<Inventory>,
  ) {}

  async create(dto: CreatePharmacyDto): Promise<Pharmacy> {
    const pharmacy = this.pharmacyRepository.create(dto);
    return this.pharmacyRepository.save(pharmacy);
  }

  async findAll(): Promise<Pharmacy[]> {
    return this.pharmacyRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findNearby(
    latitude: number,
    longitude: number,
    radiusKm: number = 10,
    medicineId?: string,
  ): Promise<Pharmacy[]> {
    const pharmacies = await this.pharmacyRepository.find({
      where: { isActive: true },
    });

    let filtered = pharmacies
      .map((pharmacy) => ({
        ...pharmacy,
        distance: haversineDistance(latitude, longitude, pharmacy.latitude, pharmacy.longitude),
      }))
      .filter((p) => p.distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance);

    if (medicineId) {
      const inventoryItems = await this.inventoryRepository.find({
        where: {
          medicineId,
          quantityOnHand: In([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100]),
        },
        relations: ['pharmacy'],
      });

      const pharmacyIdsWithStock = new Set(inventoryItems.map((i) => i.pharmacyId));
      filtered = filtered.filter((p) => pharmacyIdsWithStock.has(p.id));
    }

    return filtered;
  }

  async getStock(pharmacyId: string, medicineId?: string) {
    const query = this.inventoryRepository
      .createQueryBuilder('inventory')
      .leftJoinAndSelect('inventory.medicine', 'medicine')
      .where('inventory.pharmacyId = :pharmacyId', { pharmacyId });

    if (medicineId) {
      query.andWhere('inventory.medicineId = :medicineId', { medicineId });
    }

    return query.getMany();
  }

  async findOne(id: string): Promise<Pharmacy | null> {
    return this.pharmacyRepository.findOne({ where: { id } });
  }

  async update(id: string, dto: UpdatePharmacyDto): Promise<Pharmacy | null> {
    await this.pharmacyRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.pharmacyRepository.delete(id);
  }
}