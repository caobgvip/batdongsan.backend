import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { ApiAuth } from 'src/decorators/http.decorator';
import { ApiResponseDto } from 'src/common/dto/response.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { JwtPayloadType } from '../auth/types/jwt-payload.type';
import { ProjectService } from './project.service';
import { ProjectReqDto } from './dto/project.req.dto';
import { ProjectResDto } from './dto/project.res.dto';
import { CanCreate, CanDelete, CanList, CanUpdate } from 'src/decorators/permission.decorator';
import { PageOptionsDto } from 'src/common/dto/offset-pagination/page-options.dto';
import { OffsetPaginatedDto } from 'src/common/dto/offset-pagination/paginated.dto';

@Controller('project')
@ApiTags('Project')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Get('/get-all')
  @ApiAuth({
    type: ProjectResDto,
    summary: 'Lấy tất cả các dự án',
    statusCode: HttpStatus.OK,
  })
  @CanList('project')
  @ApiQuery({ name: 'keyword', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getAllProjects(@Query() pageOptions: PageOptionsDto): Promise<ApiResponseDto<OffsetPaginatedDto<ProjectResDto>>> {
    const data = await this.projectService.getAllProjects(pageOptions);
    return ApiResponseDto.success(data, 'Lấy tất cả dự án thành công');
  }

  @Post('/create')
  @ApiAuth({
    type: ProjectResDto,
    summary: 'Tạo dự án',
    statusCode: HttpStatus.CREATED,
  })
  @CanCreate('project')
  async createProject(@Body() createProjectDto: ProjectReqDto, @CurrentUser() user: JwtPayloadType): Promise<ApiResponseDto<ProjectResDto>> {
    const data = await this.projectService.createProject(createProjectDto, user.id);
    return ApiResponseDto.success(data, 'Tạo dự án thành công');
  }

  @Put('/update')
  @ApiAuth({
    type: ProjectResDto,
    summary: 'Cập nhật dự án',
    statusCode: HttpStatus.OK,
  })
  @CanUpdate('project')
  async updateProject(@Body() updateProjectDto: ProjectReqDto, @CurrentUser() user: JwtPayloadType): Promise<ApiResponseDto<ProjectResDto>> {
    const data = await this.projectService.updateProject(updateProjectDto, user.id);
    return ApiResponseDto.success(data, 'Cập nhật dự án thành công');
  }

  @Delete('/remove/:id')
  @ApiAuth({
    summary: 'Xóa dự án',
    statusCode: HttpStatus.OK,
  })
  @CanDelete('project')
  async removeProject(@Param('id') id: string): Promise<ApiResponseDto<void>> {
    await this.projectService.removeProject(id);
    return ApiResponseDto.success(undefined, 'Xóa dự án thành công');
  }
}
