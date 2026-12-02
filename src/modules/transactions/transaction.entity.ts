import { Column, Entity, ForeignKey, Index, PrimaryGeneratedColumn } from 'typeorm';
import { Cafe } from '../cafes/cafe.entity.js';
import { Client } from '../clients/client.entity.js';
import { Cup } from '../cups/cup.entity.js';

@Entity('transactions')
@Index('transactions_one_open_per_cup', ['cup_id'], { unique: true, where: '"returned_at" IS NULL' })
export class Transaction {
  @PrimaryGeneratedColumn('identity')
  id!: number;

  @Column({ type: 'integer', nullable: true })
  @ForeignKey(() => Client, { name: 'transactions_client_fkey' })
  client_id!: number | null;

  @Column({ type: 'integer' })
  @ForeignKey(() => Cup, { name: 'transactions_cup_fkey' })
  cup_id!: number;

  @Column({ type: 'integer' })
  @ForeignKey(() => Cafe, { name: 'transactions_from_cafe_fkey' })
  from_cafe!: number;

  @Column({ type: 'timestamptz' })
  taken_at!: Date;

  @Column({ type: 'integer', nullable: true })
  @ForeignKey(() => Cafe, { name: 'transactions_to_cafe_fkey' })
  to_cafe!: number | null;

  @Column({ type: 'timestamptz', nullable: true })
  returned_at!: Date | null;

  @Column({ type: 'numeric', precision: 10, scale: 2, default: () => '10.00' })
  deposit_amount!: string;
}
