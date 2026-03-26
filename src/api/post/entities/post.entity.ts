import { PostStatusEnum } from 'src/enums/enums';
import { Column, Entity, PrimaryGeneratedColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { AbstractEntity } from 'src/database/entites/abstract.entity';
import { UserEntity } from 'src/api/users/entites/user.entity';

@Entity('POSTS')
export class PostEntity extends AbstractEntity {
  constructor(data?: Partial<PostEntity>) {
    super();
    Object.assign(this, data);
  }

  @Index()
  @PrimaryGeneratedColumn('uuid', { name: 'ID' })
  id: string;

  @Column({ name: 'TITLE' })
  title: string;

  @Column({ name: 'SLUG' })
  slug: string;

  @Column({ name: 'CONTENT_JSON', type: 'jsonb' })
  contentJson: string;

  @Column({ name: 'CONTENT_HTML' })
  contentHtml: string;

  @Column({ name: 'AUTHOR_ID' })
  authorId: string;

  @Column({ name: 'PUBLISHED_AT', nullable: true })
  publishedAt: Date;

  @Column({ name: 'VIEWS', default: 0 })
  views: number;

  @Column({ name: 'STATUS', type: 'int' })
  status: PostStatusEnum;
  
  @ManyToOne(() => UserEntity, (user) => user.posts)
  @JoinColumn({ name: 'AUTHOR_ID', referencedColumnName: 'id' })
  author: UserEntity;
}
