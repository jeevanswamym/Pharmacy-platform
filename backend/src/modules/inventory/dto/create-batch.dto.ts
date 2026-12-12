import { IsUUID, IsInt, Min, IsDateString, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBatchDto {
  @ApiProperty({ example: 'INVENTORY-UUID-HERE' })
  @IsUUID()
  inventoryId: string;

  @ApiProperty({ example: 'BATCH-2024-001' })
  @IsString()
  batchNumber: string;

  @ApiProperty({ example: 100 })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty({ example: '2025-12-31' })
  @IsDateString()
  expiryDate: string;
}