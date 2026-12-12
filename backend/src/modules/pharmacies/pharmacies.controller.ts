import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { PharmaciesService } from './pharmacies.service';
import { CreatePharmacyDto } from './dto/create-pharmacy.dto';
import { UpdatePharmacyDto } from './dto/update-pharmacy.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PharmacistRole } from '../auth/entities/pharmacist.entity';

@ApiTags('pharmacies')
@Controller('pharmacies')
export class PharmaciesController {
  constructor(private pharmaciesService: PharmaciesService) {}

  @Get('nearby')
  @ApiOperation({ summary: 'Find nearby pharmacies (customer accessible)' })
  @ApiQuery({ name: 'lat', description: 'Latitude', required: true, type: Number })
  @ApiQuery({ name: 'lng', description: 'Longitude', required: true, type: Number })
  @ApiQuery({ name: 'radius', description: 'Search radius in km', required: false, type: Number })
  @ApiQuery({ name: 'medicineId', description: 'Filter by medicine availability', required: false, type: String })
  async findNearby(
    @Query('lat') lat: number,
    @Query('lng') lng: number,
    @Query('radius') radius?: number,
    @Query('medicineId') medicineId?: string,
  ) {
    return this.pharmaciesService.findNearby(lat, lng, radius || 10, medicineId);
  }

  @Get(':id/stock')
  @ApiOperation({ summary: 'Get pharmacy stock (customer accessible)' })
  @ApiParam({ name: 'id', description: 'Pharmacy UUID' })
  @ApiQuery({ name: 'medicineId', description: 'Filter by medicine', required: false, type: String })
  async getStock(@Param('id') id: string, @Query('medicineId') medicineId?: string) {
    return this.pharmaciesService.getStock(id, medicineId);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PharmacistRole.ADMIN, PharmacistRole.PHARMACIST)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all pharmacies (pharmacist only)' })
  async findAll() {
    return this.pharmaciesService.findAll();
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PharmacistRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create pharmacy (admin only)' })
  async create(@Body() dto: CreatePharmacyDto) {
    return this.pharmaciesService.create(dto);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get pharmacy by ID' })
  @ApiParam({ name: 'id', description: 'Pharmacy UUID' })
  async findOne(@Param('id') id: string) {
    return this.pharmaciesService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PharmacistRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update pharmacy (admin only)' })
  @ApiParam({ name: 'id', description: 'Pharmacy UUID' })
  async update(@Param('id') id: string, @Body() dto: UpdatePharmacyDto) {
    return this.pharmaciesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PharmacistRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete pharmacy (admin only)' })
  @ApiParam({ name: 'id', description: 'Pharmacy UUID' })
  async remove(@Param('id') id: string) {
    await this.pharmaciesService.remove(id);
    return { message: 'Pharmacy deleted successfully' };
  }
}