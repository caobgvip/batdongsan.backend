import { SetMetadata } from '@nestjs/common';

export const PERMISSION_KEY = 'permission';

export interface PermissionMetadata {
  module: string;
  action: string;
}

// Basic permission decorators
export const RequirePermission = (module: string, action: string) =>
  SetMetadata(PERMISSION_KEY, { module, action });

// Predefined permission decorators
export const CanCreate = (module: string) => RequirePermission(module, 'create');
export const CanRead = (module: string) => RequirePermission(module, 'read');
export const CanUpdate = (module: string) => RequirePermission(module, 'update');
export const CanDelete = (module: string) => RequirePermission(module, 'delete');
export const CanList = (module: string) => RequirePermission(module, 'list');
export const CanUpload = (module: string) => RequirePermission(module, 'upload');
export const CanDownload = (module: string) => RequirePermission(module, 'download');