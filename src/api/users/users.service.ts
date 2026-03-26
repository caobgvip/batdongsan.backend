import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './entites/user.entity';
import { plainToInstance } from 'class-transformer';
import { StatusEnum } from 'src/enums/enums';
import { UserResDto } from './dto/user.res.dto';
import { hashPassword } from 'src/utils/password.util';
import { UserReqDto } from './dto/user.req.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private usersRepository: Repository<UserEntity>,
  ) {}

  async getAllUsers(keyword?: string): Promise<UserResDto[]> {
    // Build query
    const queryBuilder = this.usersRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.status <> :status', { status: StatusEnum.DELETED })
      .orderBy('user.id', 'ASC');

    // Add search if query exists
    if (keyword) {
      queryBuilder.andWhere(
        '(user.email LIKE :keyword OR user.fullname LIKE :keyword OR user.phone LIKE :keyword)',
        { keyword: `%${keyword}%` }
      );
    }

    const users = await queryBuilder.getMany();

    return plainToInstance(UserResDto, users);
  }

  async getUserById(id: string): Promise<UserResDto> {
    const user = await this.usersRepository.findOneOrFail({ where: { id, status: StatusEnum.ACTIVE } });

    if (!user) throw new NotFoundException('Không tìm thấy tài khoản người dùng!');

    return user.toDto(UserResDto);
  }

  async createUser(dto: UserReqDto, userId: string): Promise<UserResDto> {
    const { email, password, fullname, phone, roleId, status } = dto;

    const user = await this.usersRepository.findOne({ where: { email, status: StatusEnum.ACTIVE } });
    if (user) throw new BadRequestException('Email đã tồn tại');

    const hashedPassword = await hashPassword(password);

    const newUser = new UserEntity({
      email,
      password: hashedPassword,
      fullname,
      phone,
      roleId,
      status,
      createdBy: userId,
      updatedBy: userId,
    });

    const savedUser = await this.usersRepository.save(newUser);
    return plainToInstance(UserResDto, savedUser);
  }

  async updateUser(dto: UserReqDto, userId: string): Promise<UserResDto> {
    const { id, email, fullname, phone, roleId, status } = dto;

    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Không tìm thấy tài khoản người dùng!');

    user.email = email;
    user.fullname = fullname;
    user.phone = phone;
    user.roleId = roleId;
    user.status = status;
    user.updatedBy = userId;

    const updatedUser = await this.usersRepository.save(user);
    return plainToInstance(UserResDto, updatedUser);
  }

  async removeUser(id: string, userId: string): Promise<void> {
    const user = await this.usersRepository.findOne({ where: { id, status: StatusEnum.ACTIVE } });
    if (!user) throw new NotFoundException('Không tìm thấy tài khoản người dùng!');

    user.status = StatusEnum.DELETED;
    user.updatedBy = userId;

    await this.usersRepository.save(user);
  }
}
