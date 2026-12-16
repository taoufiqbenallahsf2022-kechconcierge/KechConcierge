import type { HomeProduct, HomeProductsResponse } from "../store/home-products.store";
import type { PlanId } from "./plans";
import { publicCategories } from "./public-catalog";

type Section = typeof publicCategories[number]["homeKey"];
const sections: Record<PlanId, Section[]> = {
  luxury: ["villa", "activity", "restaurant"],
  private: ["restaurant", "transportation", "swimmingpool"],
  pool: ["villa"],
  nightlife: ["nightclub"],
  airport: ["transportation"],
  party: ["swimmingpool", "restaurant", "nightclub"],
  itinerary: ["activity"],
};

// Only use listings with explicit evidence in the localized catalog.
const privatePool = /private (?:swimming )?pool|piscine privée|piscina priv(?:ada|ata|ativa)|(?:privatem|eigenem) pool/i;
const destinations = /agafay|imlil|ourika|essaouira|palmeraie/i;

export function planSelection(id: PlanId, home: HomeProductsResponse) {
  const keys = sections[id];
  const categories = keys.map(key => publicCategories.find(c => c.homeKey === key)!);
  const items = categories.flatMap(({ homeKey, type }) =>
    (home[homeKey] ?? []).filter((item: HomeProduct) => {
      if (item.type !== type || !item.title || !item.uniqueCode || !item.thumbnail) return false;
      if (id === "pool") return privatePool.test(`${item.title} ${item.subtitle}`);
      if (id === "itinerary") return destinations.test(item.title);
      return true;
    }).slice(0, keys.length === 1 ? 4 : 1)
  );
  return { categories, items };
}
