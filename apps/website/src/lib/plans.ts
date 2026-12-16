import defaults from "../content/editorial-defaults.json";
export const plans = defaults.plans;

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
