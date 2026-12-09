import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey, TableUnique } from 'typeorm';

export class InitialSchema1700000000000 implements MigrationInterface {
  name = 'InitialSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'customers',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'full_name',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'email',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'phone',
            type: 'varchar',
            length: '20',
          },
          {
            name: 'password_hash',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'pharmacies',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'address',
            type: 'text',
          },
          {
            name: 'latitude',
            type: 'decimal',
            precision: 10,
            scale: 8,
          },
          {
            name: 'longitude',
            type: 'decimal',
            precision: 11,
            scale: 8,
          },
          {
            name: 'phone',
            type: 'varchar',
            length: '20',
          },
          {
            name: 'is_active',
            type: 'boolean',
            default: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'pharmacists',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'pharmacy_id',
            type: 'uuid',
          },
          {
            name: 'full_name',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'license_number',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'email',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'password_hash',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'role',
            type: 'varchar',
            length: '20',
            default: "'PHARMACIST'",
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'medicines',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'brand_name',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'generic_name',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'manufacturer',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'form',
            type: 'varchar',
            length: '50',
            isNullable: true,
          },
          {
            name: 'strength',
            type: 'varchar',
            length: '50',
            isNullable: true,
          },
          {
            name: 'requires_rx',
            type: 'boolean',
            default: false,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'inventory',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'pharmacy_id',
            type: 'uuid',
          },
          {
            name: 'medicine_id',
            type: 'uuid',
          },
          {
            name: 'quantity_on_hand',
            type: 'int',
            default: 0,
          },
          {
            name: 'low_stock_threshold',
            type: 'int',
            default: 10,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'batches',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'inventory_id',
            type: 'uuid',
          },
          {
            name: 'batch_number',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'quantity',
            type: 'int',
            default: 0,
          },
          {
            name: 'expiry_date',
            type: 'date',
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'stock_alerts',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'pharmacy_id',
            type: 'uuid',
          },
          {
            name: 'inventory_id',
            type: 'uuid',
          },
          {
            name: 'alert_type',
            type: 'varchar',
            length: '20',
          },
          {
            name: 'message',
            type: 'text',
          },
          {
            name: 'is_resolved',
            type: 'boolean',
            default: false,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'customers',
      new TableIndex({ name: 'IDX_customers_email', columnNames: ['email'], isUnique: true }),
    );
    await queryRunner.createIndex(
      'customers',
      new TableIndex({ name: 'IDX_customers_phone', columnNames: ['phone'], isUnique: true }),
    );

    await queryRunner.createIndex(
      'pharmacies',
      new TableIndex({ name: 'IDX_pharmacies_lat_lng', columnNames: ['latitude', 'longitude'] }),
    );
    await queryRunner.createIndex(
      'pharmacies',
      new TableIndex({ name: 'IDX_pharmacies_is_active', columnNames: ['is_active'] }),
    );

    await queryRunner.createIndex(
      'pharmacists',
      new TableIndex({ name: 'IDX_pharmacists_email', columnNames: ['email'], isUnique: true }),
    );
    await queryRunner.createIndex(
      'pharmacists',
      new TableIndex({ name: 'IDX_pharmacists_license', columnNames: ['license_number'], isUnique: true }),
    );

    await queryRunner.createIndex(
      'medicines',
      new TableIndex({ name: 'IDX_medicines_generic_name', columnNames: ['generic_name'] }),
    );
    await queryRunner.createIndex(
      'medicines',
      new TableIndex({ name: 'IDX_medicines_brand_name', columnNames: ['brand_name'] }),
    );
    await queryRunner.createIndex(
      'medicines',
      new TableIndex({ name: 'IDX_medicines_requires_rx', columnNames: ['requires_rx'] }),
    );

    await queryRunner.createIndex(
      'inventory',
      new TableIndex({ name: 'IDX_inventory_pharmacy_id', columnNames: ['pharmacy_id'] }),
    );
    await queryRunner.createIndex(
      'inventory',
      new TableIndex({ name: 'IDX_inventory_medicine_id', columnNames: ['medicine_id'] }),
    );
    await queryRunner.createIndex(
      'inventory',
      new TableIndex({ name: 'IDX_inventory_quantity', columnNames: ['quantity_on_hand'] }),
    );
    await queryRunner.createUniqueConstraint(
      'inventory',
      new TableUnique({ name: 'UQ_inventory_pharmacy_medicine', columnNames: ['pharmacy_id', 'medicine_id'] }),
    );

    await queryRunner.createIndex(
      'batches',
      new TableIndex({ name: 'IDX_batches_expiry_date', columnNames: ['expiry_date'] }),
    );
    await queryRunner.createIndex(
      'batches',
      new TableIndex({ name: 'IDX_batches_inventory_id', columnNames: ['inventory_id'] }),
    );

    await queryRunner.createIndex(
      'stock_alerts',
      new TableIndex({ name: 'IDX_stock_alerts_pharmacy_id', columnNames: ['pharmacy_id'] }),
    );
    await queryRunner.createIndex(
      'stock_alerts',
      new TableIndex({ name: 'IDX_stock_alerts_inventory_id', columnNames: ['inventory_id'] }),
    );
    await queryRunner.createIndex(
      'stock_alerts',
      new TableIndex({ name: 'IDX_stock_alerts_alert_type', columnNames: ['alert_type'] }),
    );
    await queryRunner.createIndex(
      'stock_alerts',
      new TableIndex({ name: 'IDX_stock_alerts_is_resolved', columnNames: ['is_resolved'] }),
    );
    await queryRunner.createIndex(
      'stock_alerts',
      new TableIndex({ name: 'IDX_stock_alerts_created_at', columnNames: ['created_at'] }),
    );

    await queryRunner.createForeignKey(
      'pharmacists',
      new TableForeignKey({
        columnNames: ['pharmacy_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'pharmacies',
        onDelete: 'RESTRICT',
      }),
    );

    await queryRunner.createForeignKey(
      'inventory',
      new TableForeignKey({
        columnNames: ['pharmacy_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'pharmacies',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'inventory',
      new TableForeignKey({
        columnNames: ['medicine_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'medicines',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'batches',
      new TableForeignKey({
        columnNames: ['inventory_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'inventory',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'stock_alerts',
      new TableForeignKey({
        columnNames: ['pharmacy_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'pharmacies',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'stock_alerts',
      new TableForeignKey({
        columnNames: ['inventory_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'inventory',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.query(`
      ALTER TABLE stock_alerts 
      ADD CONSTRAINT CHK_stock_alerts_type 
      CHECK (alert_type IN ('LOW_STOCK', 'EXPIRY'))
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE stock_alerts DROP CONSTRAINT IF EXISTS CHK_stock_alerts_type`);
    
    await queryRunner.dropTable('stock_alerts');
    await queryRunner.dropTable('batches');
    await queryRunner.dropTable('inventory');
    await queryRunner.dropTable('medicines');
    await queryRunner.dropTable('pharmacists');
    await queryRunner.dropTable('pharmacies');
    await queryRunner.dropTable('customers');
  }
}