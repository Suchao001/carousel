import { TEMPLATES } from "./templates.js";

export const DEFAULT_STATE = {
  username: "@suchao_0",
  theme: "Off-White / Navy / Single Accent",
  textOnly: {
    template: "quiet",
    pages: 1,
    activePage: 0,
    slides: [
      {
        html: "ทุก**ก้าวเล็ก** สำคัญพอ ๆ กับ*ปลายทาง*\n\nand the road remembers every quiet step.",
        headerLeft: "",
        headerRight: "",
        fontSize: null,
        blockSizes: { h1: null, h2: null, h3: null, p: null },
      },
      {
        html: "",
        headerLeft: "",
        headerRight: "",
        fontSize: null,
        blockSizes: { h1: null, h2: null, h3: null, p: null },
      },
    ],
  },
};

export function defaultHeaderLeft(index, total) {
  return `PAGE ${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
}

export function defaultHeaderRight(templateKey) {
  return (TEMPLATES[templateKey] || TEMPLATES.quiet).name.toUpperCase();
}
