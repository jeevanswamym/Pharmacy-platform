import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Customer } from '../src/modules/auth/entities/customer.entity';
import { Pharmacist } from '../src/modules/auth/entities/pharmacist.entity';
import { Pharmacy } from '../src/modules/pharmacies/entities/pharmacy.entity';
import { Medicine } from '../src/modules/medicines/entities/medicine.entity';
import { Inventory } from '../src/modules/inventory/entities/inventory.entity';
import { Batch } from '../src/modules/inventory/entities/batch.entity';
import { StockAlert } from '../src/modules/alerts/entities/stock-alert.entity';
import { AlertType } from '../src/modules/alerts/entities/stock-alert.entity';
import { PharmacistRole } from '../src/modules/auth/entities/pharmacist.entity';

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  username: process.env.DATABASE_USERNAME || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'pharmacy_db',
  entities: [Customer, Pharmacist, Pharmacy, Medicine, Inventory, Batch, StockAlert],
  synchronize: false,
  logging: true,
});

async function seed() {
  await dataSource.initialize();
  console.log('Database connected');

  const passwordHash = await bcrypt.hash('password123', 10);

  const pharmacies = await dataSource.getRepository(Pharmacy).save([
    {
      name: 'Central Pharmacy',
      address: '123 Main Street, Downtown, NY 10001',
      latitude: 40.7128,
      longitude: -74.0060,
      phone: '+1-555-100-0001',
      isActive: true,
    },
    {
      name: 'Greenfield Pharmacy',
      address: '456 Oak Avenue, Greenfield, NY 10002',
      latitude: 40.7580,
      longitude: -73.9855,
      phone: '+1-555-100-0002',
      isActive: true,
    },
    {
      name: 'Sunrise Pharmacy',
      address: '789 Pine Road, Sunrise, NY 10003',
      latitude: 40.7505,
      longitude: -73.9934,
      phone: '+1-555-100-0003',
      isActive: true,
    },
  ]);
  console.log('Pharmacies created');

  const medicines = await dataSource.getRepository(Medicine).save([
    {
      brandName: 'Tylenol',
      genericName: 'Acetaminophen',
      manufacturer: 'Johnson & Johnson',
      form: 'Tablet',
      strength: '500mg',
      requiresRx: false,
    },
    {
      brandName: 'Advil',
      genericName: 'Ibuprofen',
      manufacturer: 'Pfizer',
      form: 'Tablet',
      strength: '200mg',
      requiresRx: false,
    },
    {
      brandName: 'Amoxil',
      genericName: 'Amoxicillin',
      manufacturer: 'GSK',
      form: 'Capsule',
      strength: '500mg',
      requiresRx: true,
    },
    {
      brandName: 'Zyrtec',
      genericName: 'Cetirizine',
      manufacturer: 'Johnson & Johnson',
      form: 'Tablet',
      strength: '10mg',
      requiresRx: false,
    },
    {
      brandName: 'Lipitor',
      genericName: 'Atorvastatin',
      manufacturer: 'Pfizer',
      form: 'Tablet',
      strength: '20mg',
      requiresRx: true,
    },
    {
      brandName: 'Metformin',
      genericName: 'Metformin Hydrochloride',
      manufacturer: 'Teva',
      form: 'Tablet',
      strength: '500mg',
      requiresRx: true,
    },
    {
      brandName: 'Omeprazole',
      genericName: 'Omeprazole',
      manufacturer: 'AstraZeneca',
      form: 'Capsule',
      strength: '20mg',
      requiresRx: false,
    },
    {
      brandName: 'Ventolin',
      genericName: 'Salbutamol',
      manufacturer: 'GSK',
      form: 'Inhaler',
      strength: '100mcg',
      requiresRx: true,
    },
    {
      brandName: 'Augmentin',
      genericName: 'Amoxicillin/Clavulanate',
      manufacturer: 'GSK',
      form: 'Tablet',
      strength: '875mg/125mg',
      requiresRx: true,
    },
    {
      brandName: 'Claritin',
      genericName: 'Loratadine',
      manufacturer: 'Bayer',
      form: 'Tablet',
      strength: '10mg',
      requiresRx: false,
    },
  ]);
  console.log('Medicines created');

  const pharmacists = await dataSource.getRepository(Pharmacist).save([
    {
      pharmacyId: pharmacies[0].id,
      fullName: 'Dr. Alice Johnson',
      licenseNumber: 'PHARM-NY-001',
      email: 'alice@centralpharmacy.com',
      passwordHash,
      role: PharmacistRole.ADMIN,
    },
    {
      pharmacyId: pharmacies[1].id,
      fullName: 'Dr. Bob Smith',
      licenseNumber: 'PHARM-NY-002',
      email: 'bob@greenfieldpharmacy.com',
      passwordHash,
      role: PharmacistRole.PHARMACIST,
    },
    {
      pharmacyId: pharmacies[2].id,
      fullName: 'Dr. Carol White',
      licenseNumber: 'PHARM-NY-003',
      email: 'carol@sunrisepharmacy.com',
      passwordHash,
      role: PharmacistRole.PHARMACIST,
    },
  ]);
  console.log('Pharmacists created');

  const inventories: Inventory[] = [];
  for (const pharmacy of pharmacies) {
    for (const medicine of medicines) {
      const quantity = Math.floor(Math.random() * 100) + 10;
      const threshold = 15;
      const inventory = await dataSource.getRepository(Inventory).save({
        pharmacyId: pharmacy.id,
        medicineId: medicine.id,
        quantityOnHand: quantity,
        lowStockThreshold: threshold,
      });
      inventories.push(inventory);
    }
  }
  console.log('Inventory created');

  const today = new Date();
  const soonExpiry = new Date(today);
  soonExpiry.setDate(today.getDate() + 15);

  const laterExpiry = new Date(today);
  laterExpiry.setDate(today.getDate() + 90);

  const farExpiry = new Date(today);
  farExpiry.setDate(today.getDate() + 365);

  const batches = await dataSource.getRepository(Batch).save([
    { inventoryId: inventories[0].id, batchNumber: 'BATCH-001', quantity: 50, expiryDate: farExpiry },
    { inventoryId: inventories[1].id, batchNumber: 'BATCH-002', quantity: 30, expiryDate: farExpiry },
    { inventoryId: inventories[2].id, batchNumber: 'BATCH-003', quantity: 20, expiryDate: soonExpiry },
    { inventoryId: inventories[3].id, batchNumber: 'BATCH-004', quantity: 40, expiryDate: laterExpiry },
    { inventoryId: inventories[4].id, batchNumber: 'BATCH-005', quantity: 15, expiryDate: soonExpiry },
    { inventoryId: inventories[5].id, batchNumber: 'BATCH-006', quantity: 25, expiryDate: farExpiry },
    { inventoryId: inventories[13].id, batchNumber: 'BATCH-007', quantity: 10, expiryDate: soonExpiry },
    { inventoryId: inventories[14].id, batchNumber: 'BATCH-008', quantity: 5, expiryDate: farExpiry },
    { inventoryId: inventories[26].id, batchNumber: 'BATCH-009', quantity: 8, expiryDate: soonExpiry },
    { inventoryId: inventories[27].id, batchNumber: 'BATCH-010', quantity: 12, expiryDate: laterExpiry },
  ]);
  console.log('Batches created');

  inventories[2].quantityOnHand = 5;
  inventories[13].quantityOnHand = 8;
  inventories[26].quantityOnHand = 12;
  await dataSource.getRepository(Inventory).save([inventories[2], inventories[13], inventories[26]]);

  await dataSource.getRepository(StockAlert).save([
    {
      pharmacyId: pharmacies[0].id,
      inventoryId: inventories[2].id,
      alertType: AlertType.LOW_STOCK,
      message: `Low stock: ${medicines[2].brand_name} has 5 units (threshold: 15)`,
      isResolved: false,
    },
    {
      pharmacyId: pharmacies[1].id,
      inventoryId: inventories[13].id,
      alertType: AlertType.LOW_STOCK,
      message: `Low stock: ${medicines[3].brand_name} has 8 units (threshold: 15)`,
      isResolved: false,
    },
    {
      pharmacyId: pharmacies[2].id,
      inventoryId: inventories[26].id,
      alertType: AlertType.LOW_STOCK,
      message: `Low stock: ${medicines[6].brand_name} has 12 units (threshold: 15)`,
      isResolved: false,
    },
    {
      pharmacyId: pharmacies[0].id,
      inventoryId: inventories[2].id,
      alertType: AlertType.EXPIRY,
      message: `Expiring soon: ${medicines[2].brand_name} (Batch: BATCH-003) expires in 15 days`,
      isResolved: false,
    },
    {
      pharmacyId: pharmacies[1].id,
      inventoryId: inventories[4].id,
      alertType: AlertType.EXPIRY,
      message: `Expiring soon: ${medicines[4].brand_name} (Batch: BATCH-005) expires in 15 days`,
      isResolved: false,
    },
    {
      pharmacyId: pharmacies[1].id,
      inventoryId: inventories[13].id,
      alertType: AlertType.EXPIRY,
      message: `Expiring soon: ${medicines[3].brand_name} (Batch: BATCH-007) expires in 15 days`,
      isResolved: false,
    },
  ]);
  console.log('Stock alerts created');

  await dataSource.getRepository(Customer).save([
    {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '+1-555-200-0001',
      passwordHash,
    },
    {
      fullName: 'Jane Smith',
      email: 'jane@example.com',
      phone: '+1-555-200-0002',
      passwordHash,
    },
  ]);
  console.log('Customers created');

  console.log('Seeding completed successfully!');
  await dataSource.destroy();
}

seed().catch((error) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});