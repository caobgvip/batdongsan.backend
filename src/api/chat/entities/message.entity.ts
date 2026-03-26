import { MessageStatusEnum, MessageTypeEnum } from 'src/enums/enums';
import { Column, Entity, PrimaryGeneratedColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { AbstractEntity } from 'src/database/entites/abstract.entity';
import { ConversationEntity } from './conversation.entity';
import { UserEntity } from 'src/api/users/entites/user.entity';

@Entity('MESSAGES')
export class MessageEntity extends AbstractEntity {
  constructor(data?: Partial<MessageEntity>) {
    super();
    Object.assign(this, data);
  }

  @Index()
  @PrimaryGeneratedColumn('uuid', { name: 'ID' })
  id: string;

  @Index()
  @Column({ name: 'CONVERSATION_ID' })
  conversationId: string;

  @Column({ name: 'SENDER_ID' })
  senderId: string;

  @Column({ name: 'CONTENT', nullable: true })
  content: string;

  @Column({ name: 'MESSAGE_TYPE', type: 'int' })
  messageType: MessageTypeEnum;

  @Column({ name: 'FILE_IDS', type: 'text' })
  fileIds: string;

  @Column({ name: 'STATUS', type: 'int' })
  status: MessageStatusEnum;

  @ManyToOne(() => ConversationEntity, (conversation) => conversation.messages)
  @JoinColumn({ name: 'CONVERSATION_ID', referencedColumnName: 'id' })
  conversation: ConversationEntity;

  @ManyToOne(() => UserEntity, (user) => user.messages)
  @JoinColumn({ name: 'SENDER_ID', referencedColumnName: 'id' })
  sender: UserEntity;
}
