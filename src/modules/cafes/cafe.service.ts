import { Injectable } from "@nestjs/common";
// import { DatabaseService } from "@src/services/database/database.service.js";
import { Cafe } from "./cafe.entity.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateCafeDto } from "./cafe.dto.js";

@Injectable()
export class CafeService {
  constructor(
    @InjectRepository(Cafe)
    private cafesRepository: Repository<Cafe>,
  ) {}

  findAll(): Promise<Cafe[]> {
    return this.cafesRepository.find();
  }

  findOne(id: number): Promise<Cafe | null> {
    return this.cafesRepository.findOneBy({ id });
  }

  async remove(id: number): Promise<void> {
    await this.cafesRepository.delete(id);
  }

  async create(dto: CreateCafeDto): Promise<Cafe> {
    const cafe = this.cafesRepository.create(dto);

    return this.cafesRepository.save(cafe);
  }

  async patch(id: number, dto: CreateCafeDto) {
    const result = await this.cafesRepository.update(id, { name: dto.name });
    
    return result;
  }
}
