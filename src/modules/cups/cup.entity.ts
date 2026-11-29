import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('cup')
export class Cup {
  @PrimaryGeneratedColumn('identity')
  id!: number;

  @Column({ type: 'text' })
  status!: 'taken' | 'dirty' | 'ready' | 'archived';

  @Column({ type: 'text' })
  holder_type!: 'cafe' | 'client';

  @Column({ type: 'integer', nullable: true })
  holder_cafe_id!: number | null;

  @Column({ type: 'integer', nullable: true })
  holder_client_id!: number | null;

  @Column({ type: 'numeric', precision: 10, scale: 2, default: '10.00' })
  deposit_amount!: string;

  @Column({ type: 'text', array: true, nullable: true })
  photos!: string[] | null;
}
