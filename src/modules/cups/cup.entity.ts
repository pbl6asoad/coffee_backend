import { Column, Entity, ForeignKey, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Cafe } from '../cafes/cafe.entity.js';

@Entity('cup')
@Unique('cup_qr_code_key', ['qr_code'])
export class Cup {
  @PrimaryGeneratedColumn('identity')
  id!: number;

  @Column({ type: 'text', update: false })
  qr_code!: string;

  @Column({ type: 'text' })
  status!: 'taken' | 'dirty' | 'ready' | 'archived';

  @Column({ type: 'text' })
  holder_type!: 'cafe' | 'client';

  @Column({ type: 'integer', nullable: true })
  @ForeignKey(() => Cafe, { name: 'cup_holder_cafe_fkey' })
  holder_cafe_id!: number | null;

  @Column({ type: 'numeric', precision: 10, scale: 2, default: () => '10.00' })
  deposit_amount!: string;

  @Column({ type: 'text', array: true, nullable: true })
  photos!: string[] | null;
}
