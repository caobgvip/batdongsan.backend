import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from 'typeorm';
import { RoleEntity } from "./entities/role.entity";
import { plainToInstance } from "class-transformer";
import { StatusEnum } from "src/enums/enums";
import { RoleReqDto } from "./dto/role.req.dto";
import { RoleResDto } from "./dto/role.res.dto";

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(RoleEntity)
    private readonly roleRepository: Repository<RoleEntity>,
  ) {}

  async getAllRoles(): Promise<RoleResDto[]> {
    const roles = await this.roleRepository.find({
      where: {
        status: StatusEnum.ACTIVE,
      },
      select: ['id', 'code', 'name', 'description', 'status'],
    });
    return plainToInstance(RoleResDto, roles);
  }

  async createRole(dto: RoleReqDto, userId: string): Promise<RoleResDto> {
    try {
      const { code, name, description } = dto;
  
      const role = await this.roleRepository.findOne({
        where: {
          code,
          status: StatusEnum.ACTIVE,
        },
      });
  
      if (role) {
        throw new BadRequestException('Role đã tồn tại');
      }
  
      const newRole = new RoleEntity({
        code,
        name,
        description,
        status: StatusEnum.ACTIVE,
        createdBy: userId,
        updatedBy: userId,
      });
  
      await this.roleRepository.save(newRole);
  
      return plainToInstance(RoleResDto, newRole);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async updateRole(dto: RoleReqDto, userId: string): Promise<RoleResDto> {
    const { id, code, name, description } = dto;

    const role = await this.roleRepository.findOne({
      where: {
        id,
        status: StatusEnum.ACTIVE,
      },
    });

    if (!role) {
      throw new NotFoundException('Role không tồn tại');
    }

    role.code = code;
    role.name = name;
    role.description = description;
    role.updatedBy = userId;

    await this.roleRepository.save(role);

    return plainToInstance(RoleResDto, role);
  }

  async removeRole(id: string): Promise<void> {
    const role = await this.roleRepository.findOne({
      where: {
        id,
        status: StatusEnum.ACTIVE,
      },
    });

    if (!role) {
      throw new NotFoundException('Role không tồn tại');
    }

    role.status = StatusEnum.DELETED;

    await this.roleRepository.save(role);
  }
}