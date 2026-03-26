import { Column, Entity, PrimaryGeneratedColumn, Index } from 'typeorm';
import { AbstractEntity } from 'src/database/entites/abstract.entity';

@Entity('FILES')
export class FileEntity extends AbstractEntity {
  constructor(data?: Partial<FileEntity>) {
    super();
    Object.assign(this, data);
  }

  @Index()
  @PrimaryGeneratedColumn('uuid', { name: 'ID' })
  id: string;

  @Index()
  @Column({ name: 'LOCAL_PATH' })
  localPath: string;

  @Column({ name: 'FILE_NAME' })
  fileName: string;

  @Column({ name: 'FILE_SIZE' })
  fileSize: number;

  @Column({ name: 'ORIGINAL_NAME' })
  originalName: string;

  @Column({ name: 'MIME_TYPE' })
  mimeType: string;

  @Column({ name: 'OWNER_ID' })
  ownerId: string;

  @Column({ name: 'S3_KEY' })
  s3Key: string;
}
