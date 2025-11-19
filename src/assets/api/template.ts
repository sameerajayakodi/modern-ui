/* eslint-disable @typescript-eslint/no-unused-vars */
export type template = {
  _id?: string;
  name?: string;
  primary_color?: string;
  body: {
    design: {
      background: background;
      image: image;
    };
    values: {
      questions: Array<{
        id: number;
        question: string;
        subtext?: string;
        type: "radio" | "select" | "text" | "checkbox";
        options?: string[];
        required?: boolean;
      }>;
    };
  };
  header?: {
    enable: boolean;
    design: {
      style: templateStyle;
      background: background;
      logo: image;
      title: wording;
      subtitle: wording;
    };
    values: {
      title: string;
      subtitle: string;
    };
  };
  questionnaire: {
    design: {
      background: background;
      question: wording;
      subtext: wording;
      answers: wording;
    };
  };
  footer?: {
    enable: boolean;
    design: {
      background: background;
      logo: image;
      company: wording;
    };
    values: {
      companyText: string;
      twitter: string;
      facebook: string;
      instagram: string;
      linkedin: string;
    };
  };
};

export type wording = {
  font: string;
  style: Array<1 | 0>; // String [italic?, bold?, underlined?]
  color: string;
  size: number;
};

export type background = {
  gradient: boolean;
  bgColor1: string;
  bgColor2?: string;
};

export type image = {
  src: string;
  width: number;
  height: number;
  default?: string;
  enable?: boolean;
};

export enum templateStyle {
  Type1 = "type 1",
  Type2 = "type 2",
  Type3 = "type 3",
  Type4 = "type 4",
}

export const templateJSON = {
  body: {
    design: {
      background: {
        gradient: false,
        bgColor1: "#ffffff",
        bgColor2: "#f0f0f0",
      },
      image: {
        src: "",
        width: 200,
        height: 150,
        default: "",
        enable: false,
      },
    },
    values: {
      questions: [
        {
          id: 1,
          question: "What is Your Payment Method?",
          subtext: "Select a payment option",
          type: "radio",
          options: ["Cash on Delivery", "Credit Card", "Online Bank Transfer"],
          required: true,
        },
        {
          id: 2,
          question: "What is Your Internet Connection Type?",
          subtext: "Please Select Your Internet Connection",
          type: "select",
          options: ["Fiber Optic", "Cable", "DSL", "Satellite", "Mobile Data"],
          required: false,
        },
      ],
    },
  },
  header: {
    enable: true,
    design: {
      style: templateStyle.Type1,
      background: {
        gradient: false,
        bgColor1: "#ffffff",
        bgColor2: "#f5f5f5",
      },
      logo: {
        src: "",
        width: 100,
        height: 50,
        default: "",
        enable: false,
      },
      title: {
        font: "Arial",
        style: [0, 1, 0],
        color: "#333333",
        size: 24,
      },
      subtitle: {
        font: "Arial",
        style: [0, 0, 0],
        color: "#666666",
        size: 16,
      },
    },
    values: {
      title: "User Lifestyle & Preferences Survey",
      subtitle:
        "A personalized survey to know your desired technological world",
    },
  },
  questionnaire: {
    design: {
      background: {
        gradient: false,
        bgColor1: "#ffffff",
        bgColor2: "#f9f9f9",
      },
      question: {
        font: "Arial",
        style: [0, 1, 0],
        color: "#333333",
        size: 18,
      },
      subtext: {
        font: "Arial",
        style: [0, 0, 0],
        color: "#666666",
        size: 14,
      },
      answers: {
        font: "Arial",
        style: [0, 0, 0],
        color: "#333333",
        size: 16,
      },
    },
  },
  footer: {
    enable: true,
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
        default: "",
        enable: false,
      },
      company: {
        font: "Arial",
        style: [0, 0, 0],
        color: "#333333",
        size: 14,
      },
    },
    values: {
      companyText: "© 2023 Company Name. All rights reserved.",
      twitter: "",
      facebook: "",
      instagram: "",
      linkedin: "",
    },
  },
} as const satisfies template;

// Helper function to create a default template
export const createDefaultTemplate = (): template => ({
  // _id and name will be undefined for new templates, assigned by server
  primary_color: "#6366f1", // Default primary color
  body: {
    design: {
      background: {
        gradient: false,
        bgColor1: "#ffffff",
        bgColor2: "#f0f0f0",
      },
      image: {
        src: "",
        width: 200,
        height: 150,
        default: "",
        enable: false,
      },
    },
    values: {
      questions: [
        {
          id: 1,
          question: "What is Your Payment Method?",
          subtext: "Select a payment option",
          type: "radio",
          options: ["Cash on Delivery", "Credit Card", "Online Bank Transfer"],
          required: true,
        },
        {
          id: 2,
          question: "What is Your Internet Connection Type?",
          subtext: "Please Select Your Internet Connection",
          type: "select",
          options: ["Fiber Optic", "Cable", "DSL", "Satellite", "Mobile Data"],
          required: false,
        },
      ],
    },
  },
  header: {
    enable: true,
    design: {
      style: templateStyle.Type1,
      background: {
        gradient: false,
        bgColor1: "#e6d0ffff",
        bgColor2: "#f5f5f5",
      },
      logo: {
        src: "",
        width: 80,
        height: 80,
        default: "",
        enable: true,
      },
      title: {
        font: "Arial",
        style: [0, 1, 0],
        color: "#333333",
        size: 24,
      },
      subtitle: {
        font: "Arial",
        style: [0, 0, 0],
        color: "#666666",
        size: 14,
      },
    },
    values: {
      title: "User Lifestyle & Preferences Survey",
      subtitle:
        "A personalized survey to know your desired technological world",
    },
  },
  questionnaire: {
    design: {
      background: {
        gradient: false,
        bgColor1: "#ffffff",
        bgColor2: "#f9f9f9",
      },
      question: {
        font: "Arial",
        style: [0, 1, 0],
        color: "#333333",
        size: 18,
      },
      subtext: {
        font: "Arial",
        style: [0, 0, 0],
        color: "#666666",
        size: 14,
      },
      answers: {
        font: "Arial",
        style: [0, 0, 0],
        color: "#333333",
        size: 16,
      },
    },
  },
  footer: {
    enable: true,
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
        default: "",
        enable: true,
      },
      company: {
        font: "Arial",
        style: [0, 0, 0],
        color: "#333333",
        size: 14,
      },
    },
    values: {
      companyText: "© 2023 Company Name. All rights reserved.",
      twitter: "",
      facebook: "",
      instagram: "",
      linkedin: "",
    },
  },
});

// API Response types
export interface TemplateApiResponse {
  isSuccess: boolean;
  data?: template[];
  error?: string;
}

export interface TemplateUpdateResponse {
  isSuccess: boolean;
  data?: template;
  error?: string;
}

// Template with required ID for updates
export type TemplateWithId = template & {
  _id: string;
  name: string;
};

// Helper function to check if template can be updated
export const canUpdateTemplate = (
  template: template
): template is TemplateWithId => {
  return !!(template._id && template.name);
};

// Helper function to prepare template for API update
export const prepareTemplateForUpdate = (template: template): template => {
  // Remove any undefined values that might cause API issues
  const cleanTemplate = JSON.parse(JSON.stringify(template));
  return cleanTemplate;
};
