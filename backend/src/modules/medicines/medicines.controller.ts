import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { MedicinesService } from './medicines.service';
import { CreateMedicineDto } from './dto/create-medicine.dto';
import { UpdateMedicineDto } from './dto/update-medicine.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PharmacistRole } from '../auth/entities/pharmacist.entity';

@ApiTags('medicines')
@Controller('medicines')
export class MedicinesController {
  constructor(private medicinesService: MedicinesService) {}

  @Get('search')
  @ApiOperation({ summary: 'Search medicines by name (customer accessible)' })
  @ApiQuery({ name: 'q', description: 'Search query (min 2 characters)', required: true })
  async search(@Query('q') q: string) {
    return this.medicinesService.search(q);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PharmacistRole.ADMIN, PharmacistRole.PHARMACIST)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all medicines (pharmacist only)' })
  async findAll() {
    return this.medicinesService.findAll();
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PharmacistRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create medicine (admin only)' })
  async create(@Body() dto: CreateMedicineDto) {
    return this.medicinesService.create(dto);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get medicine by ID' })
  @ApiParam({ name: 'id', description: 'Medicine UUID' })
  async findOne(@Param('id') id: string) {
    return this.medicinesService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PharmacistRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update medicine (admin only)' })
  @ApiParam({ name: 'id', description: 'Medicine UUID' })
  async update(@Param('id') id: string, @Body() dto: UpdateMedicineDto) {
    return this.medicinesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PharmacistRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete medicine (admin only)' })
  @ApiParam({ name: 'id', description: 'Medicine UUID' })
  async remove(@Param('id') id: string) {
    await this.medicinesService.remove(id);
    return { message: 'Medicine deleted successfully' };
  }
}