import { IsISO8601, IsInt, Min } from 'class-validator';

export class TakeCupDto {
  @IsInt()
  @Min(1)
  cup_id!: number;

  @IsInt()
  @Min(1)
  client_id!: number;

  @IsInt()
  @Min(1)
  cafe_id!: number;

  @IsISO8601({ strict: true })
  taken_at!: string;
}