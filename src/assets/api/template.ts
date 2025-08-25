export type template = {
  header: {
    enable: boolean;
    design: {
      style: templateStyle;
      background: background;
      image?: image;
      title?: wording;
      subtitle?: wording;
    };
    value: {
      title?: string;
      desc?: string;
    };
  };
  body: {
    design: {
      background: background;
      title?: wording;
      subtitle?: wording;
      body: wording;
    };
  };
  footer: {
    enable: boolean;
    design: {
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
  enable: boolean;
  font: string;
  style: string;
  color: string;
  size: number;
};

export type background = {
  gradient: boolean;
  bgColor1: string;
  bgColor2: string;
};

export type image = {
  enable: boolean;
  src: string;
  width: number;
  height: number;
  default: string;
};

export enum templateStyle {
  Type1 = "type1",
  Type2 = "type2",
  Type3 = "type3",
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
