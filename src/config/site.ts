export const site = {
  brand: "Karry",
  indexable: false,
  brandMark: "/brand/karry-mark.svg",
  chineseName: "姚开锐",
  roles: ["AI Engineer", "Full-Stack Developer"],
  socialLinks: [] as { label: string; url: string }[],
};

export const sections = [
  "about",
  "work",
  "writing",
  "open-source",
  "lab",
  "resume",
  "contact",
] as const;
export type Section = (typeof sections)[number];
