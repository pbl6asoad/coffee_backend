import { Module } from "@nestjs/common";
import { DataSource } from "typeorm";

import { CupLifecycleController } from "./presentation/cup-lifecycle.controller.js";

import { TakeCupUseCase } from "./application/use-cases/take-cup.use-case.js";
import { UNIT_OF_WORK } from "./application/ports/unit-of-work.js";
import type { UnitOfWork } from "./application/ports/unit-of-work.js";

import { TypeOrmUnitOfWork } from "./infrastructure/persistence/typeorm-unit-of-work.js";

@Module({
  controllers: [CupLifecycleController],
  providers: [
    {
      provide: UNIT_OF_WORK,
      useFactory: (dataSource: DataSource): UnitOfWork => {
        return new TypeOrmUnitOfWork(dataSource);
      },
      inject: [DataSource],
    },
    {
      provide: TakeCupUseCase,
      useFactory: (unitOfWork: UnitOfWork): TakeCupUseCase => {
        return new TakeCupUseCase(unitOfWork);
      },
      inject: [UNIT_OF_WORK],
    }
  ]
})
export class CupLifecycleModule {}
