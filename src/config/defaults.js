import { TEMPLATES } from "./templates.js";

export const DEFAULT_STATE = {
  mode: "journey",
  username: "@suchao_0",
  theme: "Off-White / Navy / Single Accent",
  slides: [
    {
      type: "Cover Note",
      chapter: "Chapter 01",
      title: "The journey did not begin with a plan.",
      body: "It began with one quiet note saying keep walking.",
      footer: "April notes / between doubt and movement",
      progress: "01 / 05",
    },
    {
      type: "Checkpoint",
      chapter: "Checkpoint",
      title: "I stopped chasing speed and started noticing direction.",
      body: "A smaller pace made the milestones visible again.\nNot every detour was a mistake.",
      footer: "Observation: progress can be quiet",
      progress: "02 / 05",
    },
    {
      type: "Reflection",
      chapter: "Reflection",
      title: "What changed me most was repetition.",
      body: "Showing up on ordinary days built more trust than waiting for a perfect one.",
      footer: "Lesson written down for later",
      progress: "03 / 05",
    },
    {
      type: "Timeline",
      chapter: "Milestones",
      title: "Three notes from the middle of the road",
      body: "Begin before clarity.\nLet doubt travel with you.\nKeep proof of the small wins.",
      footer: "03 marks / one route",
      progress: "04 / 05",
    },
    {
      type: "Next Step",
      chapter: "Next",
      title: "Still walking, but with softer pressure.",
      body: "The next chapter is not a finish line.\nIt is just another page worth entering with care.",
      footer: "Next note: keep going gently",
      progress: "05 / 05",
    },
  ],
  activeSlide: 0,
  textOnly: {
    template: "quiet",
    pages: 1,
    activePage: 0,
    slides: [
      {
        html: "ทุก<b>ก้าวเล็ก</b> สำคัญพอ ๆ กับ<i>ปลายทาง</i><br><br>and the road remembers every quiet step.",
        headerLeft: "",
        headerRight: "",
        fontSize: null,
      },
      {
        html: "",
        headerLeft: "",
        headerRight: "",
        fontSize: null,
      },
    ],
  },
};

export const FIELD_CONFIG = [
  ["chapter", "Chapter / label"],
  ["title", "Title"],
  ["body", "Body"],
  ["footer", "Footer note"],
  ["progress", "Progress"],
];

export function defaultHeaderLeft(index, total) {
  return `PAGE ${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
}

export function defaultHeaderRight(templateKey) {
  return (TEMPLATES[templateKey] || TEMPLATES.quiet).name.toUpperCase();
}

export function makeDefaultSlide(index, total) {
  const slideNumber = index + 1;
  const types = ["Cover Note", "Checkpoint", "Reflection", "Note", "Next Step"];
  return {
    type: types[Math.min(index, types.length - 1)] || "Note",
    chapter: slideNumber === 1 ? "Chapter 01" : `Page ${String(slideNumber).padStart(2, "0")}`,
    title:
      slideNumber === 1
        ? "A quiet page to begin the story."
        : `Note ${String(slideNumber).padStart(2, "0")} belongs here.`,
    body:
      slideNumber === 1
        ? "Write one clear opening thought and let the rest unfold slowly."
        : "Add a short reflection here.\nKeep the pacing calm and readable.",
    footer: slideNumber === total ? "Closing note / next step" : "Short note / observation",
    progress: `${String(slideNumber).padStart(2, "0")} / ${String(total).padStart(2, "0")}`,
  };
}
