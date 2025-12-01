import * as api from "../api/index";
export interface QuestionnaireCreateRequest {
  questionnaire_name: string;
  survey_title: {
    en: string;
    si: string;
    ta: string;
  };
  description: {
    en: string;
    si: string;
    ta: string;
  };
  distribution_medium: string;
  supported_languages: string[];
  template: string;
  questions: Question[];
}

interface Question {
  question_text: {
    en: string;
    si: string;
    ta: string;
  };
  question_type: string;
  identifier: string;
  is_required: boolean;
  order_index: number;
  options: Option[];
}

interface Option {
  option_text: {
    en: string;
    si: string;
    ta: string;
  };
  value: string;
  order_index: number;
}

export interface QuestionnaireCreateResponse {
  status: string;
  comment: string;
  data: {
    questionnaire_id: string;
    questionnaire_name: string;
    trigger_code: string;
    distribution_url: string;
    status: string;
    total_questions: number;
    questions: any[];
    created_at: string;
  };
  suc_code: number;
}

async function createQuestionnaire(
  questionnaireData: QuestionnaireCreateRequest
): Promise<{
  isSuccess: boolean;
  error?: string;
  data?: QuestionnaireCreateResponse;
}> {
  try {
    const response = await api.createQuestionnaire(questionnaireData);
    return {
      isSuccess: true,
      data: response.data,
    };
  } catch (error: any) {
    if (error?.response?.status === 401) {
      return {
        isSuccess: false,
        error: "Authentication required. Please log in again.",
      };
    } else if (error?.response?.data?.comment) {
      return {
        isSuccess: false,
        error: error.response.data.comment,
      };
    } else {
      return {
        isSuccess: false,
        error: error?.message || "Failed to save template",
      };
    }
  }
}

async function getQuestionnaireById(id: string): Promise<{
  isSuccess: boolean;
  error?: string;
  data?: any;
}> {
  try {
    const response = await api.getQuestionnaireById(id);
    return {
      isSuccess: true,
      data: response.data,
    };
  } catch (error: any) {
    if (error?.response?.status === 401) {
      return {
        isSuccess: false,
        error: "Authentication required. Please log in again.",
      };
    } else if (error?.response?.data?.comment) {
      return {
        isSuccess: false,
        error: error.response.data.comment,
      };
    } else {
      return {
        isSuccess: false,
        error: error?.message || "Failed to retrieve questionnaire",
      };
    }
  }
}

async function updateQuestionnaireById(
  id: string,
  formData: any
): Promise<{
  isSuccess: boolean;
  error?: string;
  data?: any;
}> {
  try {
    const response = await api.updateQuestionnaireById(id, formData);
    return {
      isSuccess: true,
      data: response.data,
    };
  } catch (error: any) {
    if (error?.response?.status === 401) {
      return {
        isSuccess: false,
        error: "Authentication required. Please log in again.",
      };
    } else if (error?.response?.data?.comment) {
      return {
        isSuccess: false,
        error: error.response.data.comment,
      };
    } else {
      return {
        isSuccess: false,
        error: error?.message || "Failed to update questionnaire",
      };
    }
  }
}

async function deleteQuestionnaireById(id: string): Promise<{
  isSuccess: boolean;
  error?: string;
  data?: any;
}> {
  try {
    const response = await api.deleteQuestionnaireById(id);
    return {
      isSuccess: true,
      data: response.data,
    };
  } catch (error: any) {
    if (error?.response?.status === 401) {
      return {
        isSuccess: false,
        error: "Authentication required. Please log in again.",
      };
    } else if (error?.response?.data?.comment) {
      return {
        isSuccess: false,
        error: error.response.data.comment,
      };
    } else {
      return {
        isSuccess: false,
        error: error?.message || "Failed to delete questionnaire",
      };
    }
  }
}

export interface StartQuestionnaireRequest {
  questionnaire_id: string;
  respondent_id: string;
  distribution_medium: string;
  start_time: string;
  expiry_time: string;
  access_code?: string;
}

export interface StartQuestionnaireResponse {
  status: string;
  comment: string;
  data: {
    response_session_id: string;
    session_id: string;
    expires_at: string;
    first_question_sent: boolean;
    questionnaire_instance_id?: string;
    start_time?: string;
    expiry_time?: string;
    access_code?: string;
    qr_code_url?: string;
    survey_link?: string;
  };
  suc_code: number;
}

async function startQuestionnaire(
  formData: StartQuestionnaireRequest
): Promise<{
  isSuccess: boolean;
  error?: string;
  data?: StartQuestionnaireResponse;
}> {
  try {
    const response = await api.startQuestionnaire(formData);
    return {
      isSuccess: true,
      data: response.data,
    };
  } catch (error: any) {
    if (error?.response?.status === 401) {
      return {
        isSuccess: false,
        error: "Authentication required. Please log in again.",
      };
    } else if (error?.response?.data?.comment) {
      return {
        isSuccess: false,
        error: error.response.data.comment,
      };
    } else {
      return {
        isSuccess: false,
        error: error?.message || "Failed to start questionnaire",
      };
    }
  }
}

export interface QuestionnaireListItem {
  questionnaire_id: string;
  questionnaire_name: string;
  trigger_code: string;
  total_responses: number;
  completion_percentage: number;
  status: "DRAFT" | "ACTIVE" | "PAUSED" | "COMPLETED" | "ARCHIVED";
  createdAt: string;
  distribution_url?: string;
}

export interface QuestionnaireListResponse {
  status: string;
  comment: string;
  data: {
    questionnaires: QuestionnaireListItem[];
    pagination: {
      page: number;
      total_pages: number;
      total_count: number;
      limit: number;
      has_next_page: boolean;
      has_prev_page: boolean;
    };
  };
  suc_code: number;
}

export interface QuestionnaireFilters {
  status?: "DRAFT" | "ACTIVE" | "PAUSED" | "COMPLETED" | "ARCHIVED";
  search?: string;
  period?: "weekly" | "monthly" | "annually";
  page?: number;
  limit?: number;
}

async function getQuestionnaires(filters?: QuestionnaireFilters): Promise<{
  isSuccess: boolean;
  error?: string;
  data?: QuestionnaireListResponse;
}> {
  try {
    const response = await api.getQuestionnaires(filters);
    return {
      isSuccess: true,
      data: response.data,
    };
  } catch (error: any) {
    if (error?.response?.status === 401) {
      return {
        isSuccess: false,
        error: "Authentication required. Please log in again.",
      };
    } else if (error?.response?.data?.comment) {
      return {
        isSuccess: false,
        error: error.response.data.comment,
      };
    } else {
      return {
        isSuccess: false,
        error: error?.message || "Failed to retrieve questionnaires",
      };
    }
  }
}

export interface UpdateQuestionnaireStatusRequest {
  status: "DRAFT" | "ACTIVE" | "PAUSED" | "COMPLETED" | "ARCHIVED";
}

export interface UpdateQuestionnaireStatusResponse {
  status: string;
  comment: string;
  data: {
    questionnaire_id: string;
    status: string;
    updated_at: string;
  };
  suc_code: number;
}

async function updateQuestionnaireStatus(
  id: string,
  status: "DRAFT" | "ACTIVE" | "PAUSED" | "COMPLETED" | "ARCHIVED"
): Promise<{
  isSuccess: boolean;
  error?: string;
  data?: UpdateQuestionnaireStatusResponse;
}> {
  try {
    const response = await api.updateQuestionnaireStatus(id, { status });
    return {
      isSuccess: true,
      data: response.data,
    };
  } catch (error: any) {
    if (error?.response?.status === 401) {
      return {
        isSuccess: false,
        error: "Authentication required. Please log in again.",
      };
    } else if (error?.response?.data?.comment) {
      return {
        isSuccess: false,
        error: error.response.data.comment,
      };
    } else {
      return {
        isSuccess: false,
        error: error?.message || "Failed to update questionnaire status",
      };
    }
  }
}

export interface QuestionnaireResponseItem {
  response_id: string;
  mobile_number: string;
  submission_date: string;
  completion_percentage: number;
  status: "COMPLETED" | "IN_PROGRESS" | "TERMINATED" | "OPTED_OUT";
  time_spent: number;
  time_spent_formatted: string;
  response_medium: string;
  response_language: string;
  started_at: string;
  completed_at: string;
  completed_questions: number;
  total_questions: number;
}

export interface QuestionnaireResponsesResponse {
  status: string;
  comment: string;
  data: {
    responses: QuestionnaireResponseItem[];
    pagination: {
      current_page: number;
      total_pages: number;
      total_count: number;
      limit: number;
      has_next_page: boolean;
      has_prev_page: boolean;
    };
    summary: {
      total_responses: number;
      completed: number;
      in_progress: number;
      terminated: number;
      opted_out: number;
    };
  };
  suc_code: number;
}

export interface QuestionnaireResponseFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  start_date?: string;
  end_date?: string;
}

async function getQuestionnaireResponses(
  questionnaireId: string,
  filters?: QuestionnaireResponseFilters
): Promise<{
  isSuccess: boolean;
  error?: string;
  data?: QuestionnaireResponsesResponse;
}> {
  try {
    const response = await api.getQuestionnaireResponses(questionnaireId, filters);
    return {
      isSuccess: true,
      data: response.data,
    };
  } catch (error: any) {
    if (error?.response?.status === 401) {
      return {
        isSuccess: false,
        error: "Authentication required. Please log in again.",
      };
    } else if (error?.response?.data?.comment) {
      return {
        isSuccess: false,
        error: error.response.data.comment,
      };
    } else {
      return {
        isSuccess: false,
        error: error?.message || "Failed to retrieve questionnaire responses",
      };
    }
  }
}

export {
  createQuestionnaire,
  deleteQuestionnaireById,
  getQuestionnaireById,
  getQuestionnaires,
  getQuestionnaireResponses,
  startQuestionnaire,
  updateQuestionnaireById,
  updateQuestionnaireStatus,
};
