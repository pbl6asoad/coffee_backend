import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from './transaction.entity.js';
import { CreateTransactionDto, UpdateTransactionDto } from './transaction.dto.js';

@Injectable()
export class TransactionService {
  constructor(
    @InjectRepository(Transaction)
    private readonly repository: Repository<Transaction>,
  ) {}

  findAll(): Promise<Transaction[]> {
    return this.repository.find();
  }

  async findOne(id: number): Promise<Transaction> {
    const item = await this.repository.findOneBy({ id });
    if (!item) throw new NotFoundException('Transaction not found');
    return item;
  }

  create(dto: CreateTransactionDto): Promise<Transaction> {
    return this.repository.save(this.repository.create(dto));
  }

  async patch(id: number, dto: UpdateTransactionDto): Promise<Transaction> {
    if (Object.keys(dto).length === 0) throw new BadRequestException('No fields to update');
    const result = await this.repository.update(id, dto);
    if (!result.affected) throw new NotFoundException('Transaction not found');
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const result = await this.repository.delete(id);
    if (!result.affected) throw new NotFoundException('Transaction not found');
  }
}
