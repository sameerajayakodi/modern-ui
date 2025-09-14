import * as api from "../api/index";
import { template } from "../api/template";

export const TemplateService = {
  getTemplates,
  saveTemplate,
  updateTemplate,
  deleteTemplate,
};

// Interface for the API response
interface TemplateApiResponse {
  status: string;
  comment: string;
  data: Array<{
    _id: string;
    name: string;
    body: {
      design: {
        background: {
          gradient: boolean;
          bgColor1: string;
          bgColor2: string;
          _id: string;
        };
        image: {
          src: string;
          width: number;
          height: number;
          enable: boolean;
          _id: string;
        };
      };
    };
    header?: {
      design: {
        background: {
          gradient: boolean;
          bgColor1: string;
          bgColor2: string;
          _id: string;
        };
        logo: {
          src: string;
          width: number;
          height: number;
          enable: boolean;
          _id: string;
        };
        title: {
          font: string;
          style: number[];
          color: string;
          size: number;
          _id: string;
        };
        subtitle: {
          font: string;
          style: number[];
          color: string;
          size: number;
          _id: string;
        };
      };
      enable: boolean;
    };
    questionnaire?: {
      design: {
        background: {
          gradient: boolean;
          bgColor1: string;
          bgColor2: string;
          _id: string;
        };
        question: {
          font: string;
          style: number[];
          color: string;
          size: number;
          _id: string;
        };
        subtext: {
          font: string;
          style: number[];
          color: string;
          size: number;
          _id: string;
        };
        answers: {
          font: string;
          style: number[];
          color: string;
          size: number;
          _id: string;
        };
      };
    };
    footer?: {
      values: {
        companyText: string;
        twitter: string;
        facebook: string;
        instagram: string;
        linkedin: string;
      };
      enable: boolean;
      design: {
        style: any[];
        _id: string;
      };
    };
    __v: number;
  }>;
  suc_code: number;
}

// Function to transform API response to template format
const transformApiTemplateToTemplate = (
  apiTemplate: any
): template & { name?: string; _id?: string } => {
  // Create base body structure (always present in API response)
  const body = {
    design: {
      background: {
        gradient: apiTemplate.body.design.background.gradient,
        bgColor1: apiTemplate.body.design.background.bgColor1,
        bgColor2: apiTemplate.body.design.background.bgColor2,
      },
      image: {
        src: apiTemplate.body.design.image.src,
        width: apiTemplate.body.design.image.width,
        height: apiTemplate.body.design.image.height,
        enable: apiTemplate.body.design.image.enable,
      },
    },
    // Add default questions for body.values since this is required for the template editor
    values: {
      questions: [
        {
          id: 1,
          question: "What is Your Payment Method?",
          subtext: "Select a payment option",
          type: "radio" as const,
          options: ["Cash on Delivery", "Credit Card", "Online Bank Transfer"],
          required: true,
        },
        {
          id: 2,
          question: "What is Your Internet Connection Type?",
          subtext: "Please Select Your Internet Connection",
          type: "select" as const,
          options: ["Fiber Optic", "Cable", "DSL", "Satellite", "Mobile Data"],
          required: false,
        },
      ],
    },
  };

  // Create questionnaire section - provide default if not in API response
  const questionnaire = apiTemplate.questionnaire
    ? {
        design: {
          background: {
            gradient: apiTemplate.questionnaire.design.background.gradient,
            bgColor1: apiTemplate.questionnaire.design.background.bgColor1,
            bgColor2: apiTemplate.questionnaire.design.background.bgColor2,
          },
          question: {
            font: apiTemplate.questionnaire.design.question.font,
            style: apiTemplate.questionnaire.design.question.style as Array<
              1 | 0
            >,
            color: apiTemplate.questionnaire.design.question.color,
            size: apiTemplate.questionnaire.design.question.size,
          },
          subtext: {
            font: apiTemplate.questionnaire.design.subtext.font,
            style: apiTemplate.questionnaire.design.subtext.style as Array<
              1 | 0
            >,
            color: apiTemplate.questionnaire.design.subtext.color,
            size: apiTemplate.questionnaire.design.subtext.size,
          },
          answers: {
            font: apiTemplate.questionnaire.design.answers.font,
            style: apiTemplate.questionnaire.design.answers.style as Array<
              1 | 0
            >,
            color: apiTemplate.questionnaire.design.answers.color,
            size: apiTemplate.questionnaire.design.answers.size,
          },
        },
      }
    : {
        // Default questionnaire design when not present in API response
        design: {
          background: {
            gradient: false,
            bgColor1: "#ffffff",
            bgColor2: "#f9f9f9",
          },
          question: {
            font: "Arial",
            style: [0, 1, 0] as Array<1 | 0>,
            color: "#333333",
            size: 18,
          },
          subtext: {
            font: "Arial",
            style: [0, 0, 0] as Array<1 | 0>,
            color: "#666666",
            size: 14,
          },
          answers: {
            font: "Arial",
            style: [0, 0, 0] as Array<1 | 0>,
            color: "#333333",
            size: 16,
          },
        },
      };

  // Build result object
  const result: template & { name?: string; _id?: string } = {
    body,
    questionnaire,
    name: apiTemplate.name,
    _id: apiTemplate._id,
  };

  // Only add header if it exists in API response
  if (apiTemplate.header) {
    result.header = {
      enable: apiTemplate.header.enable,
      design: {
        style: "type1" as any, // Default style since it's not in API response
        background: {
          gradient: apiTemplate.header.design.background.gradient,
          bgColor1: apiTemplate.header.design.background.bgColor1,
          bgColor2: apiTemplate.header.design.background.bgColor2,
        },
        logo: {
          src: apiTemplate.header.design.logo.src,
          width: apiTemplate.header.design.logo.width,
          height: apiTemplate.header.design.logo.height,
          enable: apiTemplate.header.design.logo.enable,
        },
        title: {
          font: apiTemplate.header.design.title.font,
          style: apiTemplate.header.design.title.style as Array<1 | 0>,
          color: apiTemplate.header.design.title.color,
          size: apiTemplate.header.design.title.size,
        },
        subtitle: {
          font: apiTemplate.header.design.subtitle.font,
          style: apiTemplate.header.design.subtitle.style as Array<1 | 0>,
          color: apiTemplate.header.design.subtitle.color,
          size: apiTemplate.header.design.subtitle.size,
        },
      },
      values: {
        title: "User Lifestyle & Preferences Survey",
        subtitle:
          "A personalized survey to know your desired technological world",
      },
    };
  }

  // Only add footer if it exists in API response
  if (apiTemplate.footer) {
    result.footer = {
      enable: apiTemplate.footer.enable,
      design: {
        background: {
          gradient: false,
          bgColor1: "#f5f5f5",
          bgColor2: "#e0e0e0",
        },
        logo: {
          src: "",
          width: 80,
          height: 40,
          enable: false,
        },
        company: {
          font: "Arial",
          style: [0, 0, 0] as Array<1 | 0>,
          color: "#333333",
          size: 14,
        },
      },
      values: {
        companyText: apiTemplate.footer.values.companyText,
        twitter: apiTemplate.footer.values.twitter,
        facebook: apiTemplate.footer.values.facebook,
        instagram: apiTemplate.footer.values.instagram,
        linkedin: apiTemplate.footer.values.linkedin,
      },
    };
  }

  return result;
};

async function getTemplates() {
  try {
    const response = await api.getTemplates();
    const apiResponse: TemplateApiResponse = response.data;

    if (apiResponse.status === "success" && apiResponse.data) {
      const templates = apiResponse.data.map(transformApiTemplateToTemplate);
      return {
        isSuccess: true,
        data: templates,
        count: templates.length,
      };
    } else {
      return {
        isSuccess: false,
        error: apiResponse.comment || "Failed to fetch templates",
      };
    }
  } catch (error: any) {
    // Handle specific error cases
    if (error?.response?.status === 401) {
      return {
        isSuccess: false,
        error: "Authentication required. Please log in again.",
      };
    } else if (error?.response?.status === 403) {
      return {
        isSuccess: false,
        error: "Access denied. You don't have permission to view templates.",
      };
    } else if (error?.response?.status === 404) {
      return {
        isSuccess: false,
        error: "Templates endpoint not found. Please contact support.",
      };
    } else if (error?.response?.data?.comment) {
      return {
        isSuccess: false,
        error: error.response.data.comment,
      };
    } else {
      return {
        isSuccess: false,
        error:
          error?.message || "Network error occurred while fetching templates",
      };
    }
  }
}
async function saveTemplate(templateData: template, name: string) {
  try {
    const response = await api.saveTemplate({ ...templateData, name });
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

async function updateTemplate(id: string, templateData: template) {
  try {
    const response = await api.updateTemplate(id, templateData);
    return {
      isSuccess: true,
      data: response.data,
    };
  } catch (error) {
    return {
      isSuccess: false,
      error: error,
    };
  }
}

async function deleteTemplate(id: string) {
  try {
    const response = await api.deleteTemplate(id);
    return {
      isSuccess: true,
      data: response.data,
    };
  } catch (error) {
    return {
      isSuccess: false,
      error: error,
    };
  }
}
