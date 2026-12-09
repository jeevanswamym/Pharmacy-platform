import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { CreateBatchDto } from './dto/create-batch.dto';
import { UpdateBatchDto } from './dto/update-batch.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PharmacistRole } from '../auth/entities/pharmacist.entity';

@ApiTags('inventory')
@Controller('pharmacist/inventory')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(PharmacistRole.ADMIN, PharmacistRole.PHARMACIST, PharmacistRole.ASSISTANT)
@ApiBearerAuth()
export class InventoryController {
  constructor(private inventoryService: InventoryService) {}

  @Get()
  @ApiOperation({ summary: 'Get pharmacy inventory' })
  async findByPharmacy(@CurrentUser('pharmacyId') pharmacyId: string) {
    return this.inventoryService.findByPharmacy(pharmacyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get inventory item by ID' })
  @ApiParam({ name: 'id', description: 'Inventory UUID' })
  async findOne(@Param('id') id: string) {
    return this.inventoryService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update inventory item' })
  @ApiParam({ name: 'id', description: 'Inventory UUID' })
  async update(@Param('id') id: string, @Body() dto: UpdateInventoryDto) {
    return this.inventoryService.updateInventory(id, dto);
  }

  @Post('batch')
  @ApiOperation({ summary: 'Add new batch to inventory' })
  async createBatch(@Body() dto: CreateBatchDto) {
    return this.inventoryService.createBatch(dto);
  }

  @Put('batch/:id')
  @ApiOperation({ summary: 'Update batch' })
  @ApiParam({ name: 'id', description: 'Batch UUID' })
  async updateBatch(@Param('id') id: string, @Body() dto: UpdateBatchDto) {
    return this.inventoryService.updateBatch(id, dto);
  }

  @Get(':inventoryId/batches')
  @ApiOperation({ summary: 'Get batches for inventory item' })
  @ApiParam({ name: 'inventoryId', description: 'Inventory UUID' })
  async getBatches(@Param('inventoryId') inventoryId: string) {
    return this.inventoryService.getBatchesByInventory(inventoryId);
  }

  @Get('expiry/check')
  @ApiOperation({ summary: 'Check for expiring batches and create alerts' })
  @ApiQuery({ name: 'days', description: 'Days ahead to check', required: false, type: Number })
  async checkExpiry(@CurrentUser('pharmacyId') pharmacyId: string, @Query('days') days?: number) {
    return this.inventoryService.checkExpiryAlerts(pharmacyId);
  }
}