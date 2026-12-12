import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ScheduleModule } from "@nestjs/schedule";
import { AuthModule } from "./modules/auth/auth.module";
import { MedicinesModule } from "./modules/medicines/medicines.module";
import { PharmaciesModule } from "./modules/pharmacies/pharmacies.module";
import { InventoryModule } from "./modules/inventory/inventory.module";
import { AlertsModule } from "./modules/alerts/alerts.module";
import { Customer } from "./modules/auth/entities/customer.entity";
import { Pharmacist } from "./modules/auth/entities/pharmacist.entity";
import { Pharmacy } from "./modules/pharmacies/entities/pharmacy.entity";
import { Medicine } from "./modules/medicines/entities/medicine.entity";
import { Inventory } from "./modules/inventory/entities/inventory.entity";
import { Batch } from "./modules/inventory/entities/batch.entity";
import { StockAlert } from "./modules/alerts/entities/stock-alert.entity";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ".env",
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const host = configService.get<string>("DATABASE_HOST", "localhost");
        const isLocal = host === "localhost" || host === "127.0.0.1";

        return {
          type: "postgres",
          host,
          port: parseInt(
            configService.get<string>("DATABASE_PORT", "5432"),
            10,
          ),
          username: configService.get<string>("DATABASE_USERNAME"),
          password: configService.get<string>("DATABASE_PASSWORD"),
          database: configService.get<string>("DATABASE_NAME"),
          entities: [
            Customer,
            Pharmacist,
            Pharmacy,
            Medicine,
            Inventory,
            Batch,
            StockAlert,
          ],
          synchronize: false,
          ssl: isLocal ? false : { rejectUnauthorized: false },
          logging: configService.get("NODE_ENV") === "development",
          migrations: [__dirname + "/database/migrations/*{.ts,.js}"],
          migrationsTableName: "migrations",
        };
      },
      inject: [ConfigService],
    }),
    ScheduleModule.forRoot(),
    AuthModule,
    MedicinesModule,
    PharmaciesModule,
    InventoryModule,
    AlertsModule,
  ],
})
export class AppModule {}
