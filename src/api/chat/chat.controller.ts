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
    UploadedFiles,
    UseInterceptors,
  } from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ApiAuth } from 'src/decorators/http.decorator';
import { ApiResponseDto } from 'src/common/dto/response.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { JwtPayloadType } from '../auth/types/jwt-payload.type';
import { FilesInterceptor } from '@nestjs/platform-express';
import { CanCreate, CanDelete, CanList, CanUpdate } from 'src/decorators/permission.decorator';
import { CreateConversationReqDto, SendMessageReqDto } from './dto/chat.req.dto';
import { ConversationResDto, MessageResDto } from './dto/chat.res.dto';
import { ChatService } from './chat.service';
import { PageOptionsDto } from 'src/common/dto/offset-pagination/page-options.dto';
import { OffsetPaginatedDto } from 'src/common/dto/offset-pagination/paginated.dto';

@Controller('chat')
@ApiTags('Chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('/conversation/create')
  @ApiAuth({
    type: ConversationResDto,
    summary: 'Tạo cuộc hội thoại',
    statusCode: HttpStatus.CREATED,
  })
  async createConversation(@Body() dto: CreateConversationReqDto, @CurrentUser() user: JwtPayloadType): Promise<ApiResponseDto<ConversationResDto>> {
    const data = await this.chatService.createConversation(dto, user.id);
    return ApiResponseDto.success(data, 'Tạo cuộc hội thoại thành công');
  }

  @Post('/message/send')
  @UseInterceptors(FilesInterceptor('files'))
  @ApiAuth({
    type: MessageResDto,
    summary: 'Gửi tin nhắn',
    statusCode: HttpStatus.CREATED,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        conversationId: { type: 'string' },
        content: { type: 'string' },
        messageType: { type: 'number' },
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
      },
    },
  })
  async sendMessage(
    @Body() sendMessageDto: SendMessageReqDto, 
    @UploadedFiles() files: Express.Multer.File[], 
    @CurrentUser() user: JwtPayloadType
  ): Promise<ApiResponseDto<MessageResDto>> {
    const data = await this.chatService.sendMessage(sendMessageDto, files, user.id);
    return ApiResponseDto.success(data, 'Gửi tin nhắn thành công');
  }

  @Get('/message/:conversationId')
  @ApiAuth({
    type: MessageResDto,
    summary: 'Lấy tin nhắn theo cuộc hội thoại',
    statusCode: HttpStatus.OK,
  })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getMessagesByConversationId(@Param('conversationId') conversationId: string, @Query() pageOptions: PageOptionsDto): Promise<ApiResponseDto<OffsetPaginatedDto<MessageResDto>>> {
    const data = await this.chatService.getMessagesByConversationId(conversationId, pageOptions);
    return ApiResponseDto.success(data, 'Lấy tin nhắn theo cuộc hội thoại thành công');
  }
}
  