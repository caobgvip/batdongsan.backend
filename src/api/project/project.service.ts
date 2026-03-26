import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Not } from 'typeorm';
import { plainToInstance } from "class-transformer";
import { StatusEnum } from 'src/enums/enums';
import { ProjectEntity } from "./entities/project.entity";
import { ProjectReqDto } from "./dto/project.req.dto";
import { ProjectResDto } from "./dto/project.res.dto";
import { PageOptionsDto } from "src/common/dto/offset-pagination/page-options.dto";
import { OffsetPaginationDto } from "src/common/dto/offset-pagination/offset-pagination.dto";
import { OffsetPaginatedDto } from "src/common/dto/offset-pagination/paginated.dto";

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(ProjectEntity)
    private readonly projectRepository: Repository<ProjectEntity>,
  ) {}

  async getAllProjects(pageOptions: PageOptionsDto): Promise<OffsetPaginatedDto<ProjectResDto>> {
    const queryBuilder = this.projectRepository
      .createQueryBuilder('project')
      .where('project.status <> :status', { status: StatusEnum.DELETED })
      .orderBy('project.createdAt', 'DESC');

    if (pageOptions.keyword) {
      queryBuilder.andWhere(
        '(project.name LIKE :keyword)',
        { keyword: `%${pageOptions.keyword}%` },
      );
    }

    const [projects, totalRecords] = await queryBuilder
      .skip(pageOptions.offset)
      .take(pageOptions.limit)
      .getManyAndCount();

    const data = plainToInstance(ProjectResDto, projects);
    const pagination = new OffsetPaginationDto(totalRecords, pageOptions);

    return new OffsetPaginatedDto<ProjectResDto>(data, pagination);
  }

  async createProject(dto: ProjectReqDto, userId: string): Promise<ProjectResDto> {
    const { name, descriptionOverview, descriptionLocation, descriptionPremises, descriptionUtility, area, owner, address } = dto;

    const newProject = new ProjectEntity({
      code: 'DAXXX-123',
      name,
      descriptionOverview,
      descriptionLocation,
      descriptionPremises,
      descriptionUtility,
      area,
      owner,
      address,
      status: StatusEnum.ACTIVE,
      createdBy: userId,
      updatedBy: userId,
    });

    await this.projectRepository.save(newProject);

    return plainToInstance(ProjectResDto, newProject);
  }

  async updateProject(dto: ProjectReqDto, userId: string): Promise<ProjectResDto> {
    const { id, code, name, descriptionOverview, descriptionLocation, descriptionPremises, descriptionUtility, area, owner, address } = dto;

    const project = await this.projectRepository.findOne({
      where: {
        id,
        status: Not(StatusEnum.DELETED),
      },
    });

    if (!project) {
      throw new NotFoundException('Dự án không tồn tại');
    }

    // project.code = code;
    project.name = name;
    project.descriptionOverview = descriptionOverview;
    project.descriptionLocation = descriptionLocation;
    project.descriptionPremises = descriptionPremises;
    project.descriptionUtility = descriptionUtility;
    project.area = area;
    project.owner = owner;
    project.address = address;
    project.updatedBy = userId;

    await this.projectRepository.save(project);

    return plainToInstance(ProjectResDto, project);
  }

  async removeProject(id: string): Promise<void> {
    const project = await this.projectRepository.findOne({
      where: {
        id,
        status: Not(StatusEnum.DELETED),
      },
    });

    if (!project) {
      throw new NotFoundException('Dự án không tồn tại');
    }

    project.status = StatusEnum.DELETED;

    await this.projectRepository.save(project);
  }
}