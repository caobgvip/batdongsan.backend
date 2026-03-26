import { CategoryPropertyEnum, StatusEnum } from 'src/enums/enums';
import { Column, Entity, PrimaryGeneratedColumn, OneToMany, Index } from 'typeorm';
import { AbstractEntity } from 'src/database/entites/abstract.entity';
import { PropertyRentEntity } from 'src/api/property-rent/entity/property-rent.entity';
import { PropertySaleEntity } from 'src/api/property-sale/entity/property-sale.entity';
import { UserEntity } from 'src/api/users/entites/user.entity';

@Entity('ORGANIZATIONS')
export class OrganizationEntity extends AbstractEntity {
  constructor(data?: Partial<OrganizationEntity>) {
    super();
    Object.assign(this, data);
  }

  @Index()
  @PrimaryGeneratedColumn('uuid', { name: 'ID' })
  id: string;

  @Column({ name: 'NAME' })
  name: string;

  @Column({ name: 'PRIMARY_FIELD' })
  primaryField: string;

  @Column({ name: 'SECONDARY_FIELD' })
  secondaryField: string;

  @Column({ name: 'EMAIL' })
  email: string;

  @Column({ name: 'TAX_CODE' })
  taxCode: string;

  @OneToMany(() => UserEntity, (users) => users.organization)
  users?: UserEntity[];
}
