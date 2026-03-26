import { Column, Entity, PrimaryGeneratedColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { AbstractEntity } from 'src/database/entites/abstract.entity';
import { RoleEntity } from '../../roles/entities/role.entity';
import { PermissionEntity } from './permission.entity';
import { StatusEnum } from 'src/enums/enums';

@Entity('ROLE_PERMISSIONS')
export class RolePermissionEntity extends AbstractEntity {
  constructor(data?: Partial<RolePermissionEntity>) {
    super();
    Object.assign(this, data);
  }

  @Index()
  @PrimaryGeneratedColumn('uuid', { name: 'ID' })
  id: string;

  @Column({ name: 'ROLE_ID' })
  roleId: string;

  @Column({ name: 'PERMISSION_ID' })
  permissionId: string;

  @Column({ name: 'IS_GRANTED', default: true })
  isGranted: boolean;

  @Column({ name: 'STATUS', type: 'int' })
  status: StatusEnum;

  @ManyToOne(() => RoleEntity, role => role.rolePermissions)
  @JoinColumn({ name: 'ROLE_ID' })
  role: RoleEntity;

  @ManyToOne(() => PermissionEntity, permission => permission.rolePermissions)
  @JoinColumn({ name: 'PERMISSION_ID' })
  permission: PermissionEntity;
}