export class CreateTransactionDto {
  client_id!: number;
  cup_id!: number;
  from_cafe!: number;
  taken_at!: Date;
  to_cafe?: number | null;
  returned_at?: Date | null;
  deposit_amount?: string;
}

export class UpdateTransactionDto {
  client_id?: number;
  cup_id?: number;
  from_cafe?: number;
  taken_at?: Date;
  to_cafe?: number | null;
  returned_at?: Date | null;
  deposit_amount?: string;
}
