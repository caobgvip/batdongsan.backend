import { AbstractEntity } from '../../../database/entites/abstract.entity';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserEntity } from './user.entity';

@Entity('SESSIONS')
export class SessionEntity extends AbstractEntity {
  constructor(data?: Partial<SessionEntity>) {
    super();
    Object.assign(this, data);
  }

  @Index()
  @PrimaryGeneratedColumn('uuid', { name: 'ID' })
  id: string;

  @Column({ name: 'HASH', type: 'varchar', length: 255 })
  hash: string;

  @Column({ name: 'USER_ID', type: 'varchar' })
  userId: string;

  @JoinColumn({ name: 'USER_ID', referencedColumnName: 'id', foreignKeyConstraintName: 'FK_SESSION_USER' })
  @ManyToOne(() => UserEntity, (user) => user.sessions)
  user!: UserEntity;
}
