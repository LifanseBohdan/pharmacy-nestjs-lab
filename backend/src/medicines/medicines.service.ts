import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface FindMedicinesQuery {
  categoryId?: string;
  search?: string;
  inStock?: string;
  requiresPrescription?: string;
}

@Injectable()
export class MedicinesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: FindMedicinesQuery) {
    const where: Prisma.MedicineWhereInput = {};

    if (query.categoryId !== undefined && query.categoryId !== '') {
      const categoryId = Number(query.categoryId);
      if (!Number.isInteger(categoryId) || categoryId <= 0) {
        throw new BadRequestException('Некоректний параметр categoryId');
      }
      where.categoryId = categoryId;
    }

    const search = query.search?.trim();
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { manufacturer: { contains: search } },
      ];
    }

    if (query.inStock === 'true' || query.inStock === '1') {
      where.stockQuantity = { gt: 0 };
    }

    if (
      query.requiresPrescription === 'true' ||
      query.requiresPrescription === '1'
    ) {
      where.requiresPrescription = 1;
    } else if (
      query.requiresPrescription === 'false' ||
      query.requiresPrescription === '0'
    ) {
      where.requiresPrescription = 0;
    }

    return this.prisma.medicine.findMany({
      where,
      include: {
        category: true,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  async findOne(id: number) {
    const medicine = await this.prisma.medicine.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    if (!medicine) {
      throw new NotFoundException(`Препарат з id ${id} не знайдено`);
    }

    return medicine;
  }
}
