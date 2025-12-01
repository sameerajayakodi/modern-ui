import { Dayjs } from "dayjs";
import api from "./interceptor";

export const signIn = (formData: { username: string; password: string }) => {
  return api.post("/auth/login", formData);
};

export const getRoles = (formData: { page?: number; limit?: number }) => {
  const params: any = {};
  if (formData.page) {
    params.page = Number(formData.page);
  }
  if (formData.limit) {
    params.limit = Number(formData.limit);
  }
  return api.get("/roles", { params });
};

export const createRole = (formData: {
  role_name: string;
  feature_grant: string;
  description: string;
}) => {
  return api.post("/roles", formData);
};

export const updateRole = (formData: {
  role_id: number;
  role_name: string;
  feature_grant: string;
  description: string;
}) => {
  return api.patch(`/roles/${formData.role_id}`, formData);
};

export const getUsers = (formData: {
  page?: number;
  limit?: number;
  roles?: string;
  search?: string;
}) => {
  const params: any = {};
  if (formData.page) {
    params.page = Number(formData.page);
  }
  if (formData.limit) {
    params.limit = Number(formData.limit);
  }
  if (formData.roles) {
    params.roles = formData.roles;
  }
  if (formData.search) {
    params.search = formData.search;
  }
  return api.get("/users", { params });
};

export const createUser = (formData: {
  username: string;
  password: string;
  first_name: string;
  last_name: string;
  email: string;
  mobile: string;
  role: string;
}) => {
  return api.post("/users/signup", formData);
};

export const updateUser = (
  formData: {
    username?: string;
    password?: string;
    first_name?: string;
    last_name?: string;
    email?: string;
    mobile?: string;
    role?: string;
  },
  id: number
) => {
  return api.patch(`/users/${id}`, formData);
};

// Template API functions
import { template } from "./template";

export const getTemplates = () => {
  return api.get("/templates");
};

export const saveTemplate = (templateData: template) => {
  return api.post("/templates", templateData);
};

export const updateTemplate = (id: string, templateData: template) => {
  return api.patch(`/templates/${id}`, templateData);
};

export const deleteTemplate = (id: string) => {
  return api.delete(`/templates/${id}`);
};

export const getTemplateById = (id: string) => {
  return api.get(`/templates/${id}`);
};

// Questionnaire API functions
export const createQuestionnaire = (questionnaireData: any) => {
  return api.post("/questionnaires", questionnaireData);
};

export const getQuestionnaireById = (id: string) => {
  return api.get(`/questionnaires/${id}`);
};

export const updateQuestionnaireById = (id: string, questionnaireData: any) => {
  return api.put(`/questionnaires/${id}`, questionnaireData);
};

export const deleteQuestionnaireById = (id: string) => {
  return api.delete(`/questionnaires/${id}`);
};

export const startQuestionnaire = (formData: any) => {
  return api.post(`/responses/start`, formData);
};

export const getQuestionnaires = (formData?: {
  status?: string;
  search?: string;
  period?: string;
  page?: number;
  limit?: number;
}) => {
  const params: any = {};
  if (formData?.status) {
    params.status = formData.status;
  }
  if (formData?.search) {
    params.search = formData.search;
  }
  if (formData?.period) {
    params.period = formData.period;
  }
  if (formData?.page) {
    params.page = Number(formData.page);
  }
  if (formData?.limit) {
    params.limit = Number(formData.limit);
  }
  return api.get("/questionnaires", { params });
};

export const updateQuestionnaireStatus = (
  id: string,
  formData: { status: string }
) => {
  return api.patch(`/questionnaires/${id}/status`, formData);
};

export const getQuestionnaireResponses = (
  questionnaireId: string,
  formData?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    start_date?: string;
    end_date?: string;
  }
) => {
  const params: any = {};
  if (formData?.page) {
    params.page = Number(formData.page);
  }
  if (formData?.limit) {
    params.limit = Number(formData.limit);
  }
  if (formData?.search) {
    params.search = formData.search;
  }
  if (formData?.status) {
    params.status = formData.status;
  }
  if (formData?.start_date) {
    params.start_date = formData.start_date;
  }
  if (formData?.end_date) {
    params.end_date = formData.end_date;
  }
  return api.get(`/responses/questionnaire/${questionnaireId}/responses`, { params });
};

export const initiateQuestionnaire = (formData: {
  questionnaire_id: string;
  phone_number: string;
}) => {
  return api.post(`/responses/web/initialize`, formData);
};

export const verifyWebOtp = (otpCode: string, otpToken: string) => {
  return api.post(
    `/responses/web/verify-otp`,
    { otp_code: otpCode },
    {
      headers: {
        Authorization: `Bearer ${otpToken}`,
      },
    }
  );
};

export const submitWebResponse = (responseId: string, formData: any) => {
  const sessionToken = localStorage.getItem("session_token");
  return api.post(`/responses/web/submit/${responseId}`, formData, {
    headers: {
      Authorization: `Bearer ${sessionToken}`,
      "x-session-token": sessionToken || "",
    },
  });
};

//////////////////////////////////////////////////////////////////////////////////

export const getTempateMessage = () => {
  return api.get("/messages/templates/location");
};

export const updateTempateMessage = (message: string) => {
  return api.put("/messages/templates/location", { message_template: message });
};

export const updateLocation = (
  input: {
    latitude: number;
    longitude: number;
    device: string;
    platform: string;
    browser: string;
    ipAddress: string;
  },
  token: string
) => {
  return api.post(
    "locations/update-location",
    {
      latitude: input.latitude,
      longitude: input.longitude,
      device: input.device,
      platform: input.platform,
      browser: input.browser,
      ipAddress: input.ipAddress,
    },
    {
      params: {
        t: token,
      },
    }
  );
};

export const updateClickTime = (input: { token: string }) => {
  return api.post("/locations/track-click", null, {
    params: {
      t: input.token,
    },
  });
};

// Pulina
export const sendOTP = (formData: { otp: string }) => {
  //using

  const postData = {
    otp: formData.otp,
  };

  return api.post("/login/admin/verify-otp", postData);
};

export const refetchOTP = () => {
  return api.post("login/admin/resend-otp");
};

// export const signIn = (formData: { username: string; password: string; rememberMe: boolean }) => {
//   //using
//   const postData = {
//     username: formData.username,
//     password: formData.password,
//   };

//   return api.post("/login/admin/login", postData);
// };

export const sendLocationRequest = (formData: { phone: string }) => {
  const postData = {
    mobile: formData.phone,
  };

  return api.post("/locations/send-location-request", postData);
};

export const getLocationList = (formData: {
  start_date?: Date;
  end_date?: Date;
  mobile?: string;
  tracking_status?: number[];
  page?: number;
  limit?: number;
}) => {
  const params: any = {};

  if (formData.start_date) {
    params.start_date = formData.start_date.toISOString();
  }

  if (formData.end_date) {
    params.end_date = formData.end_date.toISOString();
  }

  if (formData.mobile) {
    params.mobile = formData.mobile;
  }

  if (formData.tracking_status) {
    params.tracking_status = formData.tracking_status.join(",");
  }

  if (formData.page) {
    params.page = Number(formData.page);
  }

  if (formData.limit) {
    params.limit = Number(formData.limit);
  }

  return api.get("/locations/list", { params });
};

export const getMessageList = (formData: {
  start_date?: Dayjs;
  end_date?: Dayjs;
  mobile?: string;
  page?: number;
  limit?: number;
}) => {
  const params: any = {};

  if (formData.start_date) {
    params.start_date = formData.start_date.toISOString();
  }

  if (formData.end_date) {
    params.end_date = formData.end_date.toISOString();
  }

  if (formData.mobile) {
    params.mobile = formData.mobile;
  }

  if (formData.page) {
    params.page = Number(formData.page);
  }

  if (formData.limit) {
    params.limit = Number(formData.limit);
  }

  return api.get("/locations/message-history", { params });
};

export const hideLocation = (id: number) => {
  return api.patch(`/locations/hide/${id}`);
};

export const addNewRole = (formData: {
  role: string;
  roleDescription: string;
  permissions: string;
}) => {
  return api.post("/roles", formData);
};

// export const getRoles = () => {
//   return api.get("/roles/list");
// };

export const getRolesPaginated = (formData: {
  page?: number;
  limit?: number;
  search?: string;
}) => {
  const params: any = {
    page: formData.page,
    limit: formData.limit,
    search: formData.search,
  };
  return api.get(`/roles`, { params });
};

// export const updateRole = (formData: {
//   role?: string;
//   role_id: number;
//   roleDescription?: string;
//   permissions: string;
// }) => {
//   return api.put(`/roles/${formData.role_id}`, formData);
// };

export const addNewUser = (formData: {
  fname: string;
  lname: string;
  username: string;
  mobile: string;
  password: string;
  account_role: number;
  account_type: number;
}) => {
  return api.post("login/admin/create", formData);
};

export const getAllUsers = (formData: {
  page?: number;
  limit?: number;
  role_names?: any[];
  search?: string;
}) => {
  const params: any = {};
  if (formData.page) {
    params.page = Number(formData.page);
  }
  if (formData.limit) {
    params.limit = Number(formData.limit);
  }
  if (formData.role_names) {
    params.role_ids = formData.role_names.join(",");
  }
  if (formData.search) {
    params.search = formData.search;
  }
  return api.get("/login/users/get-all", { params });
};

export const getUserById = (admin_id: number) => {
  return api.get(`/login/users/${admin_id}`);
};

// export const updateUser = (
//   formData: {
//     fname: string;
//     lname: string;
//     username: string;
//     mobile: string;
//     account_role: number;
//   },
//   admin_id: number
// ) => {
//   return api.put(`/login/admin/update/${admin_id}`, formData);
// };

export const changeUserPassword = (
  formData: {
    new_password: string;
    confirm_password: string;
  },
  admin_id: number
) => {
  return api.put(`/login/admin/change-password/${admin_id}`, formData);
};

export const deleteUser = (admin_id: number) => {
  return api.delete(`/login/users/${admin_id}`);
};

export const exportLocationData = (formData: {
  start_date?: Dayjs;
  end_date?: Dayjs;
  mobile?: string;
  tracking_status?: string[];
}) => {
  const params: any = {};

  if (formData.start_date) {
    params.start_date = formData.start_date.toISOString();
  }
  if (formData.end_date) {
    params.end_date = formData.end_date.toISOString();
  }
  if (formData.mobile) {
    params.mobile = formData.mobile;
  }
  if (formData.tracking_status) {
    params.tracking_status = formData.tracking_status.join(",");
  }

  return api.get("/locations/export-locations", {
    params,
    responseType: "blob",
  });
};

export const exportMessageList = (formData: {
  start_date?: Dayjs;
  end_date?: Dayjs;
  mobile?: string;
}) => {
  const params: any = {};

  if (formData.start_date) {
    params.start_date = formData.start_date.toISOString();
  }
  if (formData.end_date) {
    params.end_date = formData.end_date.toISOString();
  }
  if (formData.mobile) {
    params.mobile = formData.mobile;
  }

  return api.get("/locations/export-messages", {
    params,
    responseType: "blob",
  });
};

export const replaceMyPassword = (input: {
  oldPassword: string;
  newPassword: string;
}) => {
  return api.put("/login/admin/update-own-password", {
    new_password: input.newPassword,
    current_password: input.oldPassword,
  });
};

export const resetUserPassword = (input: { newPassword: string }) => {
  return api.post("/login/admin/reset-password/complete", {
    new_password: input.newPassword,
  });
};

export const forgotPassword = (input: { username: string }) => {
  return api.post("/login/admin/forgot-password", {
    username: input.username,
  });
};

export const verifyPasswordResetOtp = (input: { otp: string }) => {
  return api.post("/login/admin/reset-password/verify-otp", {
    otp: input.otp,
  });
};

export const resendPasswordResetOtp = () => {
  return api.post("/login/admin/reset-password/resend-otp");
};

// ===========================================================

export const getComapnyList = (
  search: { searchText: string },
  paginationModel: { page: number; pageSize: number }
) => {
  console.log(search, paginationModel);
  return {
    status: "success",
    data: {
      count: 3,
      data: [
        {
          id: 1,
          business_name: "ABC Traders",
          mobile: "0771234567",
          email: "abc@example.com",
          address: "123 Main St, Colombo",
          isPrepaid: 1,
          wallet_amount: 1500,
          status: 1,
          is_blacklist_bypass: 1,
          action: "", // will be rendered with custom component or button
        },
        {
          id: 2,
          business_name: "XYZ Holdings",
          mobile: "0719876543",
          email: "xyz@example.com",
          address: "456 High St, Kandy",
          isPrepaid: 0,
          wallet_amount: 3200,
          status: 1,
          is_blacklist_bypass: 0,
          action: "",
        },
        {
          id: 3,
          business_name: "Supermart Pvt Ltd",
          mobile: "0756781234",
          email: "supermart@example.com",
          address: "789 Low St, Galle",
          isPrepaid: 1,
          wallet_amount: 500,
          status: 0,
          is_blacklist_bypass: 0,
          action: "",
        },
      ],
    },
  };
};

export const createNewCompany = (input: {
  business_name: string;
  address: string;
  mobile: string;
  email: string;
  isPrepaid: "PREPAID" | "POSTPAID";
  status: boolean;
  is_blacklist_bypass: "BYSPASS" | "NO_BYPASS";
  industry: number;
  priotiry: number;
}) => {
  return api.post("/company", input);
};

export const replaceCompany = (input: {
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
}) => {
  return api.put("/company/:id", input);
};

export const getParentUserList = (
  search: { searchText: string },
  paginationModel: { page: number; pageSize: number }
) => {
  console.log(search, paginationModel);
  return {
    status: "success",
    data: {
      count: 3,
      data: [
        {
          id: 1,
          first_name: "John",
          last_name: "Doe",
          username: "johndoe",
          mobile: "0712345678",
          profile_id: "admin",
          max_contact_list_count: 5000,
          status: 1,
          is_lock: 0,
          is_opt_out_bypass: 1,
          email: "john.doe@example.com",
          business_name: "Doe Enterprises",
        },
        {
          id: 2,
          first_name: "Jane",
          last_name: "Smith",
          username: "jsmith",
          mobile: "0776543210",
          profile_id: "user",
          max_contact_list_count: 1000,
          status: 0,
          is_lock: 1,
          is_opt_out_bypass: 0,
          email: "jane.smith@example.com",
          business_name: "Smith Consulting",
        },
        {
          id: 3,
          first_name: "Mike",
          last_name: "Johnson",
          username: "mjohnson",
          mobile: "0754321987",
          profile_id: "manager",
          max_contact_list_count: 3000,
          status: 1,
          is_lock: 0,
          is_opt_out_bypass: 1,
          email: "mike.johnson@example.com",
          business_name: "Johnson Corp",
        },
      ],
    },
  };
};

export const createNewParent = (input: {
  business_id: number;
  first_name: string;
  last_name: string;
  mobile: string;
  email: string;
  profile_id: number;
  username: string;
  password: string;
  rateCard_id: number;
  assign_channels: number[];
  first_level_approver: number;
  second_level_approver?: number;
  status: boolean;
  is_lock: boolean;
  max_contact_list_count: number;
  is_opt_out_bypass: "BYSPASS" | "NO_BYPASS";
}) => {
  return api.post("/parent", input);
};

export const replaceParent = (input: {
  id: number;
  business_id: number;
  first_name: string;
  last_name: string;
  mobile: string;
  email: string;
  profile_id: number;
  username: string;
  rateCard_id: number;
  assign_channels: number[];
  first_level_approver: number;
  second_level_approver?: number;
  status: boolean;
  is_lock: boolean;
  max_contact_list_count: number;
  is_opt_out_bypass: "BYSPASS" | "NO_BYPASS";
}) => {
  return api.put("/parent/:id", input);
};

export const getApiUserList = (
  search: { searchText: string },
  paginationModel: { page: number; pageSize: number }
) => {
  console.log(search, paginationModel);
  return {
    status: "success",
    data: {
      count: 3,
      data: [
        {
          id: 1,
          first_name: "Ayesha",
          last_name: "Perera",
          username: "ayesha.p",
          mobile: "0771234567",
          status: 1,
          is_lock: 0,
          email: "ayesha.perera@example.com",
        },
        {
          id: 2,
          first_name: "Kamal",
          last_name: "Fernando",
          username: "kamalf",
          mobile: "0719876543",
          status: 0,
          is_lock: 1,
          email: "kamal.fernando@example.com",
        },
        {
          id: 3,
          first_name: "Nadeesha",
          last_name: "Senanayake",
          username: "nsena",
          mobile: "0754321987",
          status: 1,
          is_lock: 0,
          email: "nadeesha.senanayake@example.com",
        },
      ],
    },
  };
};

export const createNewApiUser = (input: {
  business_id: number;
  first_name: string;
  last_name: string;
  mobile: string;
  email: string;
  username: string;
  password: string;
  rateCard_id: number;
  assign_channels: number[];
  status: boolean;
  is_lock: boolean;
}) => {
  return api.post("/apiuser", input);
};

export const replaceApiUser = (input: {
  id: number;
  business_id: number;
  first_name: string;
  last_name: string;
  mobile: string;
  email: string;
  username: string;
  password: string;
  rateCard_id: number;
  assign_channels: number[];
  status: boolean;
  is_lock: boolean;
}) => {
  return api.put("/apiuser/:id", input);
};

export const getProfileList = (
  search: { searchText: string },
  paginationModel: { page: number; pageSize: number }
) => {
  console.log(search, paginationModel);
  return {
    status: "success",
    data: {
      count: 3,
      data: [
        {
          id: 1,
          name: "Admin",
          updated_at: "2024-10-10T14:23:45Z",
          description: "Administrator role with full access",
        },
        {
          id: 2,
          name: "Editor",
          updated_at: "2024-09-15T09:12:30Z",
          description: "Can edit content but has limited permissions",
        },
        {
          id: 3,
          name: "Viewer",
          updated_at: "2024-08-05T18:45:00Z",
          description: "Read-only access to the platform",
        },
        {
          id: 4,
          name: "Support",
          updated_at: "2024-10-01T11:01:12Z",
          description: "Handles customer support-related activities",
        },
        {
          id: 5,
          name: "Developer",
          updated_at: "2024-09-28T07:35:55Z",
          description: "Access to API keys, logs, and system configuration",
        },
      ],
    },
  };
};

export const createNewProfile = (input: {
  name: string;
  description: string;
  permission: {
    module: number;
    access: string;
  }[];
}) => {
  return api.post("/profile", input);
};

export const replaceProfile = (input: {
  id: number;
  name: string;
  description: string;
  permission: {
    module: number;
    access: string;
  }[];
}) => {
  return api.put("/profile/:id", input);
};

export const getTaxDetails = () => {
  return {
    status: "success",
    data: {
      count: 3,
      data: [
        {
          id: 1,
          key: "NBT",
          value: JSON.stringify({ rate: 10, isPercentage: 0 }),
        },
        {
          id: 2,
          key: "VAT",
          value: JSON.stringify({ rate: 15, isPercentage: 1 }),
        },
        {
          id: 3,
          key: "ServiceTax",
          value: JSON.stringify({ rate: 5, isPercentage: 1 }),
        },
      ],
    },
  };
};

export const replaceTaxDetails = (input: {
  taxRates: {
    id: number;
    value: {
      rate: number;
      isPercentage: number;
    };
  }[];
}) => {
  return api.put("/profile/:id", input);
};

export const getBlackoutDetails = () => {
  return {
    status: "success",
    data: {
      count: 3,
      data: [
        {
          id: 6,
          key: "blackout_start_timestamp",
          value: "23:00:01",
        },
        {
          id: 7,
          key: "blackout_end_timestamp",
          value: "06:00:00",
        },
      ],
    },
  };
};

export const replaceBlackoutTime = (input: {
  blackoutTimeStamps: {
    blackoutTimeStampId: number;
    value: string;
  }[];
}) => {
  return api.put("/profile/:id", input);
};

export const ResetUserPassword = (input: {
  id?: number;
  old_password?: string;
  new_password: string;
}) => {
  return api.put("/reset-password", input);
};

export const getChannelList = (
  search: { searchText: string; type?: "SMS" | "DATA" },
  paginationModel: { page: number; pageSize: number }
) => {
  console.log(search, paginationModel);
  return {
    data: {
      count: 3,
      data: [
        {
          id: 1,
          channel_name: "Main Gateway",
          trans_non_unicode: 1200,
          trans_unicode: 850,
          promo_non_unicode: 650,
          promo_unicode: 300,
          sms_count: 3000,
          first_name: "John",
          last_name: "Doe",
        },
        {
          id: 2,
          channel_name: "Backup Route",
          trans_non_unicode: 700,
          trans_unicode: 500,
          promo_non_unicode: 200,
          promo_unicode: 150,
          sms_count: 1550,
          first_name: "Jane",
          last_name: "Smith",
        },
        {
          id: 3,
          channel_name: "Marketing Path",
          trans_non_unicode: 950,
          trans_unicode: 1120,
          promo_non_unicode: 780,
          promo_unicode: 420,
          sms_count: 3270,
          first_name: "Alice",
          last_name: "Brown",
        },
        {
          id: 4,
          channel_name: "Transactional Lane",
          trans_non_unicode: 1340,
          trans_unicode: 980,
          promo_non_unicode: 520,
          promo_unicode: 310,
          sms_count: 3150,
          first_name: "Robert",
          last_name: "Johnson",
        },
      ],
    },
  };
};
