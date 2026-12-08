import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { MedicinesService } from './medicines.service';

@Controller('medicines')
export class MedicinesController {
  constructor(private readonly medicinesService: MedicinesService) {}

  @Get()
  findAll(
    @Query('categoryId') categoryId?: string,
    @Query('search') search?: string,
    @Query('inStock') inStock?: string,
    @Query('requiresPrescription') requiresPrescription?: string,
  ) {
    return this.medicinesService.findAll({
      categoryId,
      search,
      inStock,
      requiresPrescription,
    });
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.medicinesService.findOne(id);
  }
}
