import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Medicine } from './entities/medicine.entity';
import { CreateMedicineDto } from './dto/create-medicine.dto';
import { UpdateMedicineDto } from './dto/update-medicine.dto';

@Injectable()
export class MedicinesService {
  constructor(
    @InjectRepository(Medicine)
    private medicineRepository: Repository<Medicine>,
  ) {}

  async create(dto: CreateMedicineDto): Promise<Medicine> {
    const medicine = this.medicineRepository.create(dto);
    return this.medicineRepository.save(medicine);
  }

  async findAll(): Promise<Medicine[]> {
    return this.medicineRepository.find({
      order: { generic_name: 'ASC' },
    });
  }

  async search(query: string): Promise<Medicine[]> {
    if (!query || query.trim().length < 2) {
      return [];
    }
    const searchTerm = `%${query.trim()}%`;
    return this.medicineRepository
      .createQueryBuilder('medicine')
      .where('medicine.brand_name ILIKE :search', { search: searchTerm })
      .orWhere('medicine.generic_name ILIKE :search', { search: searchTerm })
      .orWhere('medicine.manufacturer ILIKE :search', { search: searchTerm })
      .orderBy('medicine.generic_name', 'ASC')
      .limit(20)
      .getMany();
  }

  async findOne(id: string): Promise<Medicine | null> {
    return this.medicineRepository.findOne({ where: { id } });
  }

  async update(id: string, dto: UpdateMedicineDto): Promise<Medicine | null> {
    await this.medicineRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.medicineRepository.delete(id);
  }
}