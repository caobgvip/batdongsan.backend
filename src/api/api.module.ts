import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { HealthModule } from './health/health.module';
import { RoleModule } from './roles/role.module';
import { PermissionModule } from './permissions/permission.module';
import { PropertySaleModule } from './property-sale/property-sale.module';
import { PropertyRentModule } from './property-rent/property-rent.module';
import { ProjectModule } from './project/project.module';
import { PostModule } from './post/post.module';
import { FileModule } from './file/file.module';
import { ChatModule } from './chat/chat.module';
import { ProvinceModule } from './province/province.module';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    PermissionModule,
    HealthModule,
    RoleModule,
    PropertySaleModule,
    PropertyRentModule,
    ProjectModule,
    PostModule,
    FileModule,
    ChatModule,
    ProvinceModule,
  ],
})
export class ApiModule {}
