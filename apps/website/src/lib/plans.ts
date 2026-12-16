export const plans = {
  luxury: { slug: "luxury-concierge-marrakech", topic: "villas" },
  private: { slug: "private-concierge-marrakech", topic: "general" },
  pool: { slug: "marrakech-villas-private-pool", topic: "villas" },
  nightlife: { slug: "marrakech-vip-nightlife", topic: "nightclubs" },
  airport: { slug: "marrakech-airport-transfers", topic: "transportation" },
  party: { slug: "marrakech-stag-hen-weekends", topic: "beachclubs" },
  itinerary: { slug: "marrakech-itinerary", topic: "experiences" },
} as const;

export type PlanId = keyof typeof plans;
export const planIds = Object.keys(plans) as PlanId[];
export const planPath = (id: PlanId) => `/services/${plans[id].slug}`;
export const planBySlug = (slug: string) => planIds.find(id => plans[id].slug === slug);

export const itineraryDays = {
  3: [0, 1, 6],
  5: [0, 1, 2, 3, 6],
  7: [0, 1, 2, 3, 4, 5, 6],
};
export type Duration = keyof typeof itineraryDays;
