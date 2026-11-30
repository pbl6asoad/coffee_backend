import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Client } from './client.entity.js';
import { CreateClientDto, UpdateClientDto } from './client.dto.js';

@Injectable()
export class ClientService {
  constructor(
    @InjectRepository(Client)
    private readonly repository: Repository<Client>,
  ) {}

  findAll(): Promise<Client[]> {
    return this.repository.find();
  }

  async findOne(id: number): Promise<Client> {
    const item = await this.repository.findOneBy({ id });

    if (!item) {
      throw new NotFoundException('Client not found');
    }

    return item;
  }

  create(dto: CreateClientDto): Promise<Client> {
    return this.repository.save(this.repository.create(dto));
  }

  async patch(id: number, dto: UpdateClientDto): Promise<Client> {
    if (Object.keys(dto).length === 0) {
      throw new BadRequestException('No fields to update');
    }

    const result = await this.repository.update(id, dto);
    
    if (!result.affected) {
      throw new NotFoundException('Client not found');
    }
    
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const result = await this.repository.delete(id);

    if (!result.affected) {
      throw new NotFoundException('Client not found');
    }
  }
}
