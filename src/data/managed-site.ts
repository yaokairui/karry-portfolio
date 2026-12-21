import type { Locale } from "../i18n";
import { aboutStories, aboutEnding, type StoryId } from "./about-stories";
import overrides from "./managed-site.json";

export type StoryText = (typeof aboutStories)[StoryId][Locale];
export type EndingText = (typeof aboutEnding)[Locale];
export type ChapterSettings = { title: string; image: string; alt: string };

export interface SiteSettings {
  stories?: Partial<Record<Locale, Partial<Record<StoryId, StoryText>>>>;
  chapters?: Partial<Record<Locale, Record<string, ChapterSettings>>>;
  ending?: Partial<Record<Locale, EndingText>>;
  resume?: string;
}

export const publishedSite: SiteSettings = overrides;
export const resumePath = "/resume/karry.pdf";

export function storyText(settings: SiteSettings, id: StoryId, locale: Locale) {
  return settings.stories?.[locale]?.[id] ?? aboutStories[id][locale];
}

export function endingText(settings: SiteSettings, locale: Locale) {
  return settings.ending?.[locale] ?? aboutEnding[locale];
}
