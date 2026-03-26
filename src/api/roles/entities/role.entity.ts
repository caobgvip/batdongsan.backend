import { StatusEnum } from 'src/enums/enums';
import { Column, Entity, PrimaryGeneratedColumn, OneToMany, Index } from 'typeorm';
import { AbstractEntity } from 'src/database/entites/abstract.entity';
import { UserEntity } from '../../users/entites/user.entity';
import { RolePermissionEntity } from 'src/api/permissions/entities/role-permission.entity';

@Entity('ROLES')
export class RoleEntity extends AbstractEntity {
  constructor(data?: Partial<RoleEntity>) {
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

  @Column({ name: 'STATUS', type: 'int' })
  status: StatusEnum;

  @OneToMany(() => UserEntity, (user) => user.role)
  users?: UserEntity[];

  @OneToMany(() => RolePermissionEntity, (rolePermission) => rolePermission.role)
  rolePermissions?: RolePermissionEntity[];
}
