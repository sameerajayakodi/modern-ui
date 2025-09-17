export type User = {
  _id?: string;
  organization_id?: string;
  first_name: string;
  last_name: string;
  username: string;
  email?: string;
  mobile: string;
  password: string;
  role?: "ORG_ADMIN" | "ORG_MARKETER" | "ORG_ANALYST" | "ORG_DEV";
  feature_grant?: string;
  access_token?: string | null;
  mfa_enabled?: boolean;
  otp?: string | null;
  otp_token?: string | null;
  reset_token?: string | null;
  otp_created_at?: Date | null;
  otp_attempts?: number;
  otp_resend_attempts?: number;
  login_attempts?: number;
  lock_time?: Date | null;
  account_locked?: boolean;
  account_activated?: boolean;
  last_login_at?: Date | null;
  password_changed_at?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
  // full_name is a virtual, you can compute it in frontend if needed
  full_name?: string;
};

export const PERMISSIONS = {
  IS_SUPER_ADMIN: 1,
  IS_PRIMARY_ROLE: 2,
  USERS_FETCH: 3,
  USERS_MODIFY: 4,
  ROLES_FETCH: 5,
  ROLES_MODIFY: 6,
  TEMPLATE_FETCH: 7,
  TEMPLATE_MODIFY: 8,
  QUESTIONNAIRE_FETCH: 9,
  QUESTIONNAIRE_MODIFY: 10,
};
