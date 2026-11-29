export class CreateCupDto {
  status!: 'taken' | 'dirty' | 'ready' | 'archived';
  holder_type!: 'cafe' | 'client';
  holder_cafe_id?: number | null;
  holder_client_id?: number | null;
  deposit_amount?: string;
  photos?: string[] | null;
}

export class UpdateCupDto {
  status?: 'taken' | 'dirty' | 'ready' | 'archived';
  holder_type?: 'cafe' | 'client';
  holder_cafe_id?: number | null;
  holder_client_id?: number | null;
  deposit_amount?: string;
  photos?: string[] | null;
}
