import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('clients')
export class Client {
  @PrimaryGeneratedColumn('identity')
  id!: number;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'text' })
  contact!: string;
}
