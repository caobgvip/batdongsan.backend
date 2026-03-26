import { StringField, StringFieldOptional, StringFieldOptionalAllowEmpty } from 'src/decorators/field.decorators';

export class PermissionReqDto {
  @StringFieldOptional()
  id?: string;

  @StringField()
  name: string;

  @StringFieldOptionalAllowEmpty()
  description: string;

  @StringField()
  module: string;

  @StringField()
  action: string;
}

export class RolePermissionDto {
  @StringField()
  roleId: string;

  @StringField({ each: true })
  permissionIds: string[];
}