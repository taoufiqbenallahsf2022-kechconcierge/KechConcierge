import defaults from "../content/editorial-defaults.json";
export const guides = defaults.guides;

export type GuideId = keyof typeof guides;
export const guideIds = Object.keys(guides) as GuideId[];
export const guidePath = (id: GuideId) => `/blog/${guides[id].slug}`;
export const guideBySlug = (slug: string) => guideIds.find(id => guides[id].slug === slug);
