import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('identity')
  id!: number;

  @Column({ type: 'integer' })
  client_id!: number;

  @Column({ type: 'integer' })
  cup_id!: number;

  @Column({ type: 'integer' })
  from_cafe!: number;

  @Column({ type: 'timestamptz' })
  taken_at!: Date;

  @Column({ type: 'integer', nullable: true })
  to_cafe!: number | null;

  @Column({ type: 'timestamptz', nullable: true })
  returned_at!: Date | null;

  @Column({ type: 'numeric', precision: 10, scale: 2, default: '10.00' })
  deposit_amount!: string;
}
