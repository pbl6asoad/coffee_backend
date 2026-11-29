import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CafeService } from './cafe.service.js';
import { CreateCafeDto } from './cafe.dto.js';

@Controller('cafes')
export class CafesController {
    constructor(private readonly cafeService: CafeService) {}
    @Get()
    getAllCafes() {
        return this.cafeService.findAll()
    }

    @Post()
    create(@Body() dto: CreateCafeDto) {
        return this.cafeService.create(dto)
    }

    @Patch(':id')
    patch(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: CreateCafeDto
    ) {
        return this.cafeService.patch(id, dto)
    }

    @Delete(':id')
    delete(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.cafeService.remove(id)
    }
}
