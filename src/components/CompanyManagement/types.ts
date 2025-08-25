export interface CompanyInterface {
  id: number;
  business_name: string;
  address: string;
  mobile: string;
  email: string;
  isPrepaid: "PREPAID" | "POSTPAID";
  status: boolean;
  is_blacklist_bypass: "BYSPASS" | "NO_BYPASS";
  industry: number;
  priotiry: number;
}
export interface ParentUserInterface {
  id: number;
  business_id: number;
  first_name: string;
  last_name: string;
  mobile: string;
  email: string;
  profile_id: number;
  username: string;
  password: string;
  confirm_password: string;
  rateCard_id: number;
  assign_channels: number[];
  first_level_approver: number;
  allow_second_level_approver: boolean;
  second_level_approver: number;
  status: boolean;
  is_lock: boolean;
  max_contact_list_count: number;
  is_opt_out_bypass: "BYSPASS" | "NO_BYPASS";
}
export interface ApiUserInterface {
  id: number;
  business_id: number;
  first_name: string;
  last_name: string;
  mobile: string;
  email: string;
  username: string;
  password: string;
  confirm_password: string;
  rateCard_id: number;
  assign_channels: number[];
  status: boolean;
  is_lock: boolean;
}

export interface ProfileInterface {
  id: number;
  name: string;
  description: string;
  permission : {
    module: number;
    access: string;
  }[]
}

export interface ResetPasswordInterface {
  id: number;
  password: string;
  old_password: string;
  confirm_password: string;
}