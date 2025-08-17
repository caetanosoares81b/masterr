import { roles } from "./admin";

export const permissions = {
    [roles.SUPER_ADMIN]: ['create_database', 'delete_database', 'manage_everything'],
    [roles.ADMIN]: ['create_profiles', 'manage_pos', 'company_configuration'],
    [roles.SUPERVISOR]: ['manage_erp', 'view_documents'],
    [roles.OPERATOR]: ['work_pos'],
    [roles.CUSTOMIZED]: ['limited_pos', 'limited_erp'],
  };
  