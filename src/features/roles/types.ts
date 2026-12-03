export const ACTIONS = {
  VIEW: "view",
  EDIT: "edit",
  DELETE: "delete",
  CREATE: "create",
  UPDATE: "update",
  IMPORT: "import",
  EXPORT: "export",
  DOWNLOAD: "download",
  UPLOAD: "upload",
  VERSION: "version",
  VERSION_ROLLBACK: "version_rollback",
} as const;

export type ActionType = (typeof ACTIONS)[keyof typeof ACTIONS];

export interface ActionPermission {
  user?: string | null;
  menu: string;
  elementKey?: string | null;
  actions: ActionType[];
}

export interface Role {
  _id: string;
  name: string;
  label: string;
  description?: string;
  menuBasePath?: string | null;
  department?: string | null;
  loginEnabled: boolean;
  menus?: string[];
  permissions: ActionPermission[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

