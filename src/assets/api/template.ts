export type template = {
  body: {
    design: {
      image?: image;
      background?: background;
    };
  };
  header?: {
    enable: boolean;
    design: {
      style: templateStyle;
      background: background;
      logo?: image;
      title?: wording;
      subtitle?: wording;
    };
    // values: {
    //   title?: string;
    //   desc?: string;
    // };
  };
  questionnaire?: {
    design: {
      background: background;
      question?: wording;
      subtext?: wording;
      answers: wording;
    };
  };
  footer?: {
    enable: boolean;
    design: {
      background: background;
      logo: image;
      company?: wording;
    };
    values: {
      company?: wording;
      twitter?: string;
      facebook?: string;
      instagram?: string;
      linkedin?: string;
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
};

export enum templateStyle {
  Type1 = "type1",
  Type2 = "type2",
  Type3 = "type3",
  Type4 = "type4",
}

const templateJSON = {
  header: {
    design: {
      enable: true,
      style: "type 1",
      background: {
        gradient: true,
        bgColor1: "rgba",
        bgColor2: "rgba",
      },
      image: {
        enable: false,
        src: "",
        width: 23,
        height: 89,
        defalut: "",
      },
      title: {
        enable: false,
        font: "",
        style: "bold",
        color: "rgba",
      },
      subtitle: {
        enable: false,
        font: "",
        style: "bold",
        color: "rgba",
      },
    },
    value: {
      serveyTitle: "",
      desc: "",
    },
  },
  body: {
    design: {
      image: {
        enable: false,
        src: "",
        width: 23,
        height: 89,
        defalut: "",
      },
      title: {
        enable: false,
        font: "",
        style: "bold",
        color: "rgba",
      },
      subtitle: {
        enable: false,
        font: "",
        style: "bold",
        color: "rgba",
      },
    },
    value: {
      questions: [],
    },
  },
};
