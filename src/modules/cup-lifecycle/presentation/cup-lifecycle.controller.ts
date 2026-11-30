import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  HttpCode,
  NotFoundException,
  Post,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';

import { CupLifecycleNotFoundError } from '../application/cup-lifecycle.errors.js';
import { TakeCupUseCase } from '../application/use-cases/take-cup.use-case.js';
import { CupCannotBeTakenError } from '../domain/cup.errors.js';
import { TakeCupDto } from './dto/take-cup.dto.js';

@Controller('cup-lifecycle')
export class CupLifecycleController {
  constructor(private readonly takeCupUseCase: TakeCupUseCase) {}

  @Post('take')
  @HttpCode(204)
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  )
  async takeCup(@Body() dto: TakeCupDto): Promise<void> {
    const takenAt = new Date(dto.taken_at);

    if (Number.isNaN(takenAt.getTime())) {
      throw new BadRequestException('Некорректная дата выдачи');
    }

    try {
      await this.takeCupUseCase.execute({
        cupId: dto.cup_id,
        clientId: dto.client_id,
        cafeId: dto.cafe_id,
        takenAt,
      });
    } catch (error) {
      if (error instanceof CupLifecycleNotFoundError) {
        throw new NotFoundException(error.message);
      }

      if (error instanceof CupCannotBeTakenError) {
        throw new ConflictException(error.message);
      }

      throw error;
    }
  }
}