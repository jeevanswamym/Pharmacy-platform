import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { AppModule } from "../src/app.module";

let cachedServer: any;

export default async function handler(req: any, res: any) {
  if (!cachedServer) {
    const app = await NestFactory.create(AppModule);

    app.setGlobalPrefix("api");

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );

    app.enableCors({ origin: true, credentials: true });

    const config = new DocumentBuilder()
      .setTitle("Pharmacy Platform API")
      .setDescription("Pharmacy Inventory and Customer Search Platform")
      .setVersion("1.0")
      .addBearerAuth()
      .addTag("auth", "Authentication endpoints")
      .addTag("medicines", "Medicine search and management")
      .addTag("pharmacies", "Pharmacy search and management")
      .addTag("inventory", "Inventory management")
      .addTag("alerts", "Stock alerts and notifications")
      .build();

    const document = SwaggerModule.createDocument(app, config);

    SwaggerModule.setup("docs", app, document, { useGlobalPrefix: true });

    await app.init();

    cachedServer = app.getHttpAdapter().getInstance();
  }

  return cachedServer(req, res);
}
