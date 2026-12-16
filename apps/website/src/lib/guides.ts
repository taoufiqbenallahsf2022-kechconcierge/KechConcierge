export const guides = {
  trips: { slug: "day-trips-from-marrakech", topic: "experiences" },
  areas: { slug: "where-to-stay-in-marrakech", topic: "villas" },
  clubs: { slug: "marrakech-beach-club-prices", topic: "beachclubs" },
  dinner: { slug: "marrakech-rooftop-or-dinner-show", topic: "restaurants" },
} as const;

export type GuideId = keyof typeof guides;
export const guideIds = Object.keys(guides) as GuideId[];
export const guidePath = (id: GuideId) => `/blog/${guides[id].slug}`;
export const guideBySlug = (slug: string) => guideIds.find(id => guides[id].slug === slug);
