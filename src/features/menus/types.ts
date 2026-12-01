import type { UserType } from "@/features/auth/types";

export interface MenuTreeNode {
  _id: string;
  label: string;
  icon?: string;
  url?: string;
  position: "sidebar" | "topbar";
  visibility: "public" | "private";
  userType: UserType | null;
  parent: string | null;
  level: 0 | 1 | 2;
  sequence: number;
  children: MenuTreeNode[];
}

