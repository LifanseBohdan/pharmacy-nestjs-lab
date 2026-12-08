import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CategoriesModule } from './categories/categories.module';
import { HealthModule } from './health/health.module';
import { MedicinesModule } from './medicines/medicines.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [PrismaModule, HealthModule, CategoriesModule, MedicinesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
