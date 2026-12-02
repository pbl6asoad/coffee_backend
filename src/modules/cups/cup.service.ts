import { randomUUID } from 'node:crypto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cup } from './cup.entity.js';
import { CreateCupDto, UpdateCupDto } from './cup.dto.js';

@Injectable()
export class CupService {
  constructor(
    @InjectRepository(Cup)
    private readonly repository: Repository<Cup>,
  ) {}

  findAll(): Promise<Cup[]> {
    return this.repository.find();
  }

  async findOne(id: number): Promise<Cup> {
    const item = await this.repository.findOneBy({ id });

    if (!item) {
      throw new NotFoundException('Cup not found');
    }

    return item;
  }

  create(dto: CreateCupDto): Promise<Cup> {
    return this.repository.save(this.repository.create({ ...dto, qr_code: randomUUID() }));
  }

  async patch(id: number, dto: UpdateCupDto): Promise<Cup> {
    if (Object.hasOwn(dto, 'qr_code')) {
      throw new BadRequestException('QR code cannot be changed');
    }

    if (Object.keys(dto).length === 0) {
      throw new BadRequestException('No fields to update');
    }

    const result = await this.repository.update(id, dto);

    if (!result.affected) {
      throw new NotFoundException('Cup not found');
    }

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const result = await this.repository.delete(id);

    if (!result.affected) {
      throw new NotFoundException('Cup not found');
    }
  }
}
