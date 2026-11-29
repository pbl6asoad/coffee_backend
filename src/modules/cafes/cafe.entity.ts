import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity('cafes')
export class Cafe {
  @PrimaryGeneratedColumn('identity')
  id!: number;

  @Column({ type: 'text'})
  name!: string;
}
