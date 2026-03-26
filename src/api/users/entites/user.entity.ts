import { StatusEnum } from 'src/enums/enums';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { SessionEntity } from './session.entity';
import { AbstractEntity } from 'src/database/entites/abstract.entity';
import { RoleEntity } from 'src/api/roles/entities/role.entity';
import { OrganizationEntity } from 'src/api/organization/entities/organization.entity';
import { PostEntity } from 'src/api/post/entities/post.entity';
import { ConversationEntity } from 'src/api/chat/entities/conversation.entity';
import { MessageEntity } from 'src/api/chat/entities/message.entity';

@Entity('USERS')
export class UserEntity extends AbstractEntity {
  constructor(data?: Partial<UserEntity>) {
    super();
    Object.assign(this, data);
  }

  @Index()
  @PrimaryGeneratedColumn('uuid', { name: 'ID' })
  id: string;

  @Index()
  @Column({ name: 'EMAIL' })
  email: string;

  @Column({ name: 'FULLNAME' })
  fullname: string;

  @Column({ name: 'PHONE' })
  phone: string;

  @Column({ name: 'PASSWORD' })
  password: string;

  @Column({ name: 'ROLE_ID' })
  roleId: string;
  
  @Column({ 
    name: 'LAST_ACTIVED_TIME',
    type: 'timestamp',
    nullable: true,
    default: null
  })
  lastActivedTime: Date;

  @Column({ name: 'ORGANIZATION_ID', nullable: true })
  organizationId: string;

  @Column({ name: 'STATUS', type: 'int' })
  status: StatusEnum;

  @OneToMany(() => SessionEntity, (session) => session.user)
  sessions?: SessionEntity[];

  @ManyToOne(() => RoleEntity, (role) => role.users)
  @JoinColumn({ name: 'ROLE_ID', referencedColumnName: 'id' })
  role: RoleEntity;

  @ManyToOne(() => OrganizationEntity, (organization) => organization.users)
  @JoinColumn({ name: 'ORGANIZATION_ID', referencedColumnName: 'id' })
  organization: OrganizationEntity;

  @OneToMany(() => PostEntity, (post) => post.author)
  posts?: PostEntity[];

  @OneToMany(() => ConversationEntity, (conversation) => conversation.user)
  conversationsUser?: ConversationEntity[];

  @OneToMany(() => ConversationEntity, (conversation) => conversation.agent)
  conversationsAgent?: ConversationEntity[];

  @OneToMany(() => MessageEntity, (message) => message.sender)
  messages?: MessageEntity[];
}
