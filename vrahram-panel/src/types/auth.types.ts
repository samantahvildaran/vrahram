export type UserRole = "admin" | "agency" | "support" | "user" | "super_admin";

export interface AuthUser {
  id: number;
  username: string;
  full_name: string | null;
  mobile: string | null;
  avatar_url: string | null;
  role: UserRole | string;
  roles?: string[];
  is_super_admin?: boolean;
  permissions?: string[];
  created_at: string | null;
  updated_at?: string | null;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}
