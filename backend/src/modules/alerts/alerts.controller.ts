import { Controller, Get, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { AlertsService } from './alerts.service';
import { AlertType } from './entities/stock-alert.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PharmacistRole } from '../auth/entities/pharmacist.entity';

@ApiTags('alerts')
@Controller('pharmacist/alerts')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(PharmacistRole.ADMIN, PharmacistRole.PHARMACIST, PharmacistRole.ASSISTANT)
@ApiBearerAuth()
export class AlertsController {
  constructor(private alertsService: AlertsService) {}

  @Get()
  @ApiOperation({ summary: 'Get pharmacy alerts' })
  @ApiQuery({ name: 'type', enum: AlertType, required: false })
  @ApiQuery({ name: 'resolved', type: Boolean, required: false })
  async findByPharmacy(
    @CurrentUser('pharmacyId') pharmacyId: string,
    @Query('type') type?: AlertType,
    @Query('resolved') resolved?: boolean,
  ) {
    return this.alertsService.findByPharmacy(pharmacyId, type, resolved);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get unresolved alerts count' })
  async getSummary(@CurrentUser('pharmacyId') pharmacyId: string) {
    return this.alertsService.getUnresolvedCount(pharmacyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get alert by ID' })
  @ApiParam({ name: 'id', description: 'Alert UUID' })
  async findOne(@Param('id') id: string) {
    return this.alertsService.findOne(id);
  }

  @Patch(':id/resolve')
  @ApiOperation({ summary: 'Resolve alert' })
  @ApiParam({ name: 'id', description: 'Alert UUID' })
  async resolve(@Param('id') id: string) {
    return this.alertsService.resolve(id);
  }
}