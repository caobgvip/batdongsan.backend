import { StatusEnum } from 'src/enums/enums';
import { Column, Entity, PrimaryGeneratedColumn, OneToMany, ManyToMany, Index } from 'typeorm';
import { AbstractEntity } from 'src/database/entites/abstract.entity';
import { RolePermissionEntity } from './role-permission.entity';

@Entity('PERMISSIONS')
export class PermissionEntity extends AbstractEntity {
  constructor(data?: Partial<PermissionEntity>) {
    super();
    Object.assign(this, data);
  }

  @Index()
  @PrimaryGeneratedColumn('uuid', { name: 'ID' })
  id: string;

  @Index()
  @Column({ name: 'CODE' })
  code: string;

  @Column({ name: 'NAME' })
  name: string;

  @Column({ name: 'DESCRIPTION' })
  description: string;

  @Column({ name: 'MODULE' })
  module: string;

  @Column({ name: 'ACTION' })
  action: string;

  @Column({ name: 'STATUS', type: 'int' })
  status: StatusEnum;

  @OneToMany(() => RolePermissionEntity, rp => rp.permission)
  rolePermissions?: RolePermissionEntity[];
}
