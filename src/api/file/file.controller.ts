import { Controller, Delete, HttpStatus, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ApiAuth } from 'src/decorators/http.decorator';
import { ApiResponseDto } from 'src/common/dto/response.dto';
import { CloudflareService } from 'src/cloudflare/cloudflare.service';

@Controller('file')
@ApiTags('File')
export class FileController {
  constructor(private readonly cloudflareService: CloudflareService) {}

  @Delete(':key')
  @ApiAuth({
    summary: 'Xóa file trên Cloudflare R2',
    statusCode: HttpStatus.OK,
  })
  async deleteFile(@Param('key') key: string): Promise<ApiResponseDto<null>> {
    await this.cloudflareService.delete(key);
    return ApiResponseDto.success(null, 'Xóa file thành công');
  }
}