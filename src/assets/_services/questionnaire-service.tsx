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
    questionnaire: {
      creator_id: string;
      questionnaire_name: string;
      survey_title: {};
      description: {};
      distribution_medium: string[];
      supported_languages: string[];
      status: string;
      template: string;
      is_active: boolean;
      _id: string;
      createdAt: string;
      updatedAt: string;
      __v: number;
    };
    questions_count: number;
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

export {
  createQuestionnaire,
  deleteQuestionnaireById,
  getQuestionnaireById,
  updateQuestionnaireById,
};
