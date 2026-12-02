import type { UserType } from "@/features/auth/types";

export type MenuPosition = "sidebar" | "topbar";

export interface MenuTreeNode {
  _id: string;
  label: string;
  icon?: string;
  url?: string;
  /** Client-side command key (topbar only), e.g. "setDarkTheme" or "logout". */
  action?: string;
  position: MenuPosition;
  visibility: "public" | "private";
  userType: UserType | null;
  parent: string | null;
  level: 0 | 1 | 2;
  sequence: number;
  children: MenuTreeNode[];
}

export interface MenuListResponse {
  success: boolean;
  data: MenuTreeNode[];
}

