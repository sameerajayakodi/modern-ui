import * as api from "../api/index";
import { template, templateStyle } from "../api/template";

export const TemplateService = {
  getTemplates,
  getTemplateById,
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
    primary_color?: string;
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
        style: string;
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

//! Function to transform API response to template format
const transformApiTemplateToTemplate = (apiTemplate: any): template => {
  console.log(
    "Transforming API template:",
    apiTemplate._id,
    "primary_color:",
    apiTemplate.primary_color
  ); // Debug log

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
    primary_color: apiTemplate.primary_color, // Add primary_color from API
  }; // Only add header if it exists in API response
  if (apiTemplate.header) {
    result.header = {
      enable: apiTemplate.header.enable,
      design: {
        style: apiTemplate.header.design.style as templateStyle,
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
          gradient: apiTemplate.footer.design?.background?.gradient || false,
          bgColor1:
            apiTemplate.footer.design?.background?.bgColor1 || "#f5f5f5",
          bgColor2:
            apiTemplate.footer.design?.background?.bgColor2 || "#e0e0e0",
        },
        logo: {
          src: apiTemplate.footer.design?.logo?.src || "",
          width: apiTemplate.footer.design?.logo?.width || 80,
          height: apiTemplate.footer.design?.logo?.height || 40,
          enable: apiTemplate.footer.design?.logo?.enable || false,
        },
        company: {
          font: apiTemplate.footer.design?.company?.font || "Arial",
          style:
            (apiTemplate.footer.design?.company?.style as Array<1 | 0>) ||
            ([0, 0, 0] as Array<1 | 0>),
          color: apiTemplate.footer.design?.company?.color || "#333333",
          size: apiTemplate.footer.design?.company?.size || 14,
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

//! Function to transform template to API format
const transformTemplateToApiFormat = (templateData: template) => {
  console.log(
    "Transforming template to API format, primary_color:",
    templateData.primary_color
  );
  const apiTemplate: any = {
    name: templateData.name,
    primary_color: templateData.primary_color, // Include primary_color for API
    body: {
      design: {
        background: {
          gradient: templateData.body.design.background.gradient,
          bgColor1: templateData.body.design.background.bgColor1,
          bgColor2: templateData.body.design.background.bgColor2,
        },
        image: {
          width: templateData.body.design.image.width,
          height: templateData.body.design.image.height,
          default: templateData.body.design.image.default || "",
          enable: templateData.body.design.image.enable,
        },
      },
    },
    questionnaire: {
      design: {
        background: {
          gradient: templateData.questionnaire.design.background.gradient,
          bgColor1: templateData.questionnaire.design.background.bgColor1,
          bgColor2: templateData.questionnaire.design.background.bgColor2,
        },
        question: {
          font: templateData.questionnaire.design.question.font,
          style: templateData.questionnaire.design.question.style,
          color: templateData.questionnaire.design.question.color,
          size: templateData.questionnaire.design.question.size,
        },
        subtext: {
          font: templateData.questionnaire.design.subtext.font,
          style: templateData.questionnaire.design.subtext.style,
          color: templateData.questionnaire.design.subtext.color,
          size: templateData.questionnaire.design.subtext.size,
        },
        answers: {
          font: templateData.questionnaire.design.answers.font,
          style: templateData.questionnaire.design.answers.style,
          color: templateData.questionnaire.design.answers.color,
          size: templateData.questionnaire.design.answers.size,
        },
      },
    },
  };

  // Add header if it exists
  if (templateData.header) {
    apiTemplate.header = {
      enable: templateData.header.enable,
      design: {
        style: templateData.header.design.style, // This should be "type 1", "type 2", etc.
        background: {
          gradient: templateData.header.design.background.gradient,
          bgColor1: templateData.header.design.background.bgColor1,
          bgColor2: templateData.header.design.background.bgColor2,
        },
        logo: {
          src: templateData.header.design.logo.src || "",
          width: templateData.header.design.logo.width,
          height: templateData.header.design.logo.height,
          default: templateData.header.design.logo.default || "",
          enable: templateData.header.design.logo.enable,
        },
        title: {
          font: templateData.header.design.title.font,
          style: templateData.header.design.title.style,
          color: templateData.header.design.title.color,
          size: templateData.header.design.title.size,
        },
        subtitle: {
          font: templateData.header.design.subtitle.font,
          style: templateData.header.design.subtitle.style,
          color: templateData.header.design.subtitle.color,
          size: templateData.header.design.subtitle.size,
        },
      },
      values: {
        title: templateData.header.values.title,
        subtitle: templateData.header.values.subtitle,
      },
    };
  }

  // Add footer if it exists
  if (templateData.footer) {
    apiTemplate.footer = {
      enable: templateData.footer.enable,
      design: {
        background: {
          gradient: templateData.footer.design.background.gradient,
          bgColor1: templateData.footer.design.background.bgColor1,
          bgColor2: templateData.footer.design.background.bgColor2,
        },
        logo: {
          src: templateData.footer.design.logo.src || "",
          width: templateData.footer.design.logo.width,
          height: templateData.footer.design.logo.height,
          enable: templateData.footer.design.logo.enable,
        },
        company: {
          font: templateData.footer.design.company.font,
          style: templateData.footer.design.company.style,
          color: templateData.footer.design.company.color,
          size: templateData.footer.design.company.size,
        },
      },
      values: {
        companyText: templateData.footer.values.companyText,
        twitter: templateData.footer.values.twitter || "",
        facebook: templateData.footer.values.facebook || "",
        instagram: templateData.footer.values.instagram || "",
        linkedin: templateData.footer.values.linkedin || "",
      },
    };
  }

  return apiTemplate;
};

//get templates
async function getTemplates() {
  try {
    const response = await api.getTemplates();
    const apiResponse: TemplateApiResponse = response.data;

    console.log("Raw API response:", apiResponse); // Debug log

    if (apiResponse.status === "success" && apiResponse.data) {
      console.log("API templates data:", apiResponse.data); // Debug log
      const templates = apiResponse.data.map(transformApiTemplateToTemplate);
      console.log("Transformed templates:", templates); // Debug log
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

    return {
      isSuccess: false,
      error:
        error?.message || "Network error occurred while fetching templates",
    };
  }
}

//get template by id
async function getTemplateById(id: string) {
  try {
    const response = await api.getTemplateById(id);
    const apiResponse = response.data;

    if (apiResponse.status === "success" && apiResponse.data) {
      const template = transformApiTemplateToTemplate(apiResponse.data);
      return {
        isSuccess: true,
        data: template,
      };
    } else {
      return {
        isSuccess: false,
        error: apiResponse.comment || "Failed to fetch template",
      };
    }
  } catch (error: any) {
    return {
      isSuccess: false,
      error: error?.message || "Network error occurred while fetching template",
    };
  }
}

async function saveTemplate(templateData: template, name: string) {
  try {
    // Add name to template data and transform to API format
    const templateWithName = { ...templateData, name };
    const apiFormattedData = transformTemplateToApiFormat(templateWithName);

    const response = await api.saveTemplate(apiFormattedData);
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
    console.log("Updating template with ID:", id, templateData);

    // Transform template data to API format
    const apiFormattedData = transformTemplateToApiFormat(templateData);

    console.log("API formatted data:", apiFormattedData);

    const response = await api.updateTemplate(id, apiFormattedData);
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
