import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from 'typeorm';
import { plainToInstance } from "class-transformer";
import { ConversationEntity } from "./entities/conversation.entity";
import { CreateConversationReqDto, SendMessageReqDto } from "./dto/chat.req.dto";
import { ConversationResDto, MessageResDto } from "./dto/chat.res.dto";
import { MessageEntity } from "./entities/message.entity";
import { FileEntity } from "src/cloudflare/entities/file.entity";
import { CloudflareService } from "src/cloudflare/cloudflare.service";
import { v4 as uuidv4 } from 'uuid';
import { MessageStatusEnum, MessageTypeEnum, StatusEnum } from "src/enums/enums";
import { PageOptionsDto } from "src/common/dto/offset-pagination/page-options.dto";
import { OffsetPaginationDto } from "src/common/dto/offset-pagination/offset-pagination.dto";
import { OffsetPaginatedDto } from "src/common/dto/offset-pagination/paginated.dto";
import { ConfigService } from "@nestjs/config";
import { AllConfigType } from "src/config/config.type";

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ConversationEntity)
    private readonly conversationRepository: Repository<ConversationEntity>,
    @InjectRepository(MessageEntity)
    private readonly messageRepository: Repository<MessageEntity>,
    @InjectRepository(FileEntity)
    private readonly fileRepository: Repository<FileEntity>,
    private readonly cloudflareService: CloudflareService,
    private readonly configService: ConfigService<AllConfigType>,
  ) {}

  async createConversation(dto: CreateConversationReqDto, userId: string): Promise<ConversationResDto> {
    try {
      const { userId: userIdFromDto, agentId, propertyRentId, propertySaleId } = dto;
  
      const conversation = new ConversationEntity({
        userId: userIdFromDto,
        agentId,
        propertyRentId,
        propertySaleId,
        status: StatusEnum.ACTIVE,
        createdBy: userId,
        updatedBy: userId,
      });
  
      await this.conversationRepository.save(conversation);
  
      return plainToInstance(ConversationResDto, conversation);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async sendMessage(dto: SendMessageReqDto, files: Express.Multer.File[], userId: string): Promise<MessageResDto> {
    const { conversationId, content, messageType } = dto;

    const uploadedFileIds: string[] = [];

    if (messageType !== MessageTypeEnum.TEXT && files && files.length > 0) {
      for (const file of files) {
        if (!file?.buffer) {
          throw new BadRequestException('File không hợp lệ');
        }

        const originalName = file.originalname || 'file';
        const ext = originalName.includes('.') ? originalName.split('.').pop() : '';
        const fileName = `${uuidv4()}${ext ? `.${ext}` : ''}`;
        const s3Key = `messages/${fileName}`;

        await this.cloudflareService.upload(
          s3Key,
          file.buffer,
          file.mimetype || 'application/octet-stream',
        );

        const fileEntity = new FileEntity({
          localPath: s3Key,
          fileName,
          fileSize: file.size || 0,
          originalName,
          mimeType: file.mimetype || 'application/octet-stream',
          ownerId: 'MESSAGES',
          s3Key,
          createdBy: userId,
          updatedBy: userId,
        });

        const savedFile = await this.fileRepository.save(fileEntity);
        uploadedFileIds.push(savedFile.id);
      }
    }

    const message = new MessageEntity({
      conversationId,
      content,
      messageType,
      senderId: userId,
      fileIds: uploadedFileIds.join(','),
      status: MessageStatusEnum.SENT,
      createdBy: userId,
      updatedBy: userId,
    });

    await this.messageRepository.save(message);

    return plainToInstance(MessageResDto, message);
  }

  async getMessagesByConversationId(conversationId: string, pageOptions: PageOptionsDto): Promise<OffsetPaginatedDto<MessageResDto>> {
    const queryBuilder = this.messageRepository
      .createQueryBuilder('messages')
      .where('messages.status <> :status', { status: MessageStatusEnum.DELETED })
      .andWhere('messages.conversationId = :conversationId', { conversationId })
      .orderBy('messages.createdAt', 'ASC');

    const [messages, totalRecords] = await queryBuilder
      .skip(pageOptions.offset)
      .take(pageOptions.limit)
      .getManyAndCount();

    const data = plainToInstance(MessageResDto, messages);

    const allFileIds = new Set<string>();
    for (const m of messages) {
      if (m.fileIds != null && m.fileIds.trim() !== '') {
        m.fileIds.split(',').map((x) => x.trim()).filter(Boolean).forEach((id) => allFileIds.add(id));
      }
    }

    let fileMap = new Map<string, FileEntity>();
    if (allFileIds.size > 0) {
      const files = await this.fileRepository.find({
        where: { id: In([...allFileIds]) },
      });
      fileMap = new Map(files.map((f) => [f.id, f]));
    }

    const cloudflareConfig = this.configService.get('cloudflare', { infer: true });
    const publicUrlBase = cloudflareConfig?.publicUrl;

    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];
      const dto = data[i];
      const ids = msg.fileIds != null && msg.fileIds.trim() !== ''
          ? msg.fileIds.split(',').map((x) => x.trim()).filter(Boolean)
          : [];
      if (ids.length > 0) {
        dto.images = ids.map((id) => {
          const f = fileMap.get(id);
          return f ? (publicUrlBase ? `${publicUrlBase}/${f.s3Key}` : f.s3Key) : null;
        }).filter((url): url is string => url != null);
      } else {
        dto.images = [];
      }
    }

    const pagination = new OffsetPaginationDto(totalRecords, pageOptions);

    return new OffsetPaginatedDto<MessageResDto>(data, pagination);
  }
}