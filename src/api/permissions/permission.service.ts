import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@nestjs/typeorm';
import { Repository, EntityManager, Not, In } from 'typeorm';
import { PermissionReqDto, RolePermissionDto } from './dto/permission.req.dto';
import { PermissionResDto } from './dto/permission.res.dto';
import { StatusEnum } from '../../enums/enums';
import { plainToInstance } from 'class-transformer';
import { PermissionEntity } from './entities/permission.entity';
import { RolePermissionEntity } from './entities/role-permission.entity';
import { RoleEntity } from '../roles/entities/role.entity';

@Injectable()
export class PermissionService {
  constructor(
    @InjectRepository(PermissionEntity)
    private permissionRepository: Repository<PermissionEntity>,
    @InjectRepository(RoleEntity)
    private roleEntity: Repository<RoleEntity>,
    @InjectRepository(RolePermissionEntity)
    private rolePermRepository: Repository<RolePermissionEntity>,
  ) {}

  async createPermission(dto: PermissionReqDto, userId: string): Promise<PermissionResDto> {
    const { name, description, module, action } = dto;
    const permission = new PermissionEntity({
      code: `${module}.${action}`,
      name,
      description,
      module,
      action,
      status: StatusEnum.ACTIVE,
      createdBy: userId,
      updatedBy: userId,
    });
    const newPermission = await this.permissionRepository.save(permission);
    return plainToInstance(PermissionResDto, newPermission);
  }

  async assignPermissionToRole(dto: RolePermissionDto, userId: string): Promise<boolean> {
    const { roleId, permissionIds } = dto;
  
    const permissions = await Promise.all(
      permissionIds.map(async (id) => {
        const permission = await this.permissionRepository.findOne({
          where: { id, status: Not(StatusEnum.DELETED) }
        });
        if (!permission) {
          throw new BadRequestException(`Permission với id ${id} không tồn tại`);
        }
        return permission;
      })
    );

    const currentRolePermissions = await this.rolePermRepository.find({
      where: {
        roleId,
        status: Not(StatusEnum.DELETED)
      }
    });
    const currentPermissionIds = currentRolePermissions.map((p) => p.permissionId);

    const toAdd = permissionIds.filter((id) => !currentPermissionIds.includes(id));
    const toRemove = currentPermissionIds.filter((id) => !permissionIds.includes(id));

    if (toRemove.length > 0) {
      await this.rolePermRepository.update(
        { roleId, permissionId: In(toRemove) },
        { status: StatusEnum.DELETED }
      );
    }

    if (toAdd.length > 0) {
      const newRolePermissions = toAdd.map((permissionId) => ({
        roleId,
        permissionId,
        isGranted: true,
        status: StatusEnum.ACTIVE,
        createdBy: userId,
        updatedBy: userId,
      }));
      await this.rolePermRepository.save(newRolePermissions);
    }

    return true;
  }

  async hasPermission(roleId: string, permissionCode: string): Promise<boolean> {
    try {
      const role = await this.roleEntity.findOne({
        where: { id: roleId, status: StatusEnum.ACTIVE },
      });

      if (!role) return false;

      // Kiểm tra permission thông qua RolePermission
      const permission = await this.rolePermRepository.findOne({
        where: {
          roleId,
          status: StatusEnum.ACTIVE,
          isGranted: true,
          permission: {
            code: permissionCode,
            status: StatusEnum.ACTIVE
          }
        },
        relations: ['permission'],
      });

      return !!permission;
    } catch (error) {
      console.error('Error checking permission:', error);
      return false;
    }
  }

  async getRolePermissionsByRole(roleId: string): Promise<PermissionResDto[]> {
    try {
      const rolePermissions = await this.rolePermRepository.find({
        where: { roleId, status: StatusEnum.ACTIVE },
        relations: ['permission'],
      });

      return rolePermissions.map((rp) => plainToInstance(PermissionResDto, rp.permission));
    } catch (error) {
      console.error('Error getting role permissions:', error);
      return [];
    }
  }
} 