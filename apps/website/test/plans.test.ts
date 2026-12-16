import assert from "node:assert/strict";
import test from "node:test";
import { planSelection } from "../src/lib/plan-products";
import { planIds, planPath, planBySlug, itineraryDays } from "../src/lib/plans";
import { invitationTopic } from "../src/lib/chat-invitation";
import type { HomeProduct } from "../src/store/home-products.store";
import drafts from "../src/content/plans/drafts.json";

test("public planning links resolve to a topic and have localized drafts", () => {
  for (const id of planIds) {
    assert.equal(planBySlug(planPath(id).split("/").pop()!), id);
    for (const copy of Object.values(drafts)) assert.ok(copy[id].length > 10);
  }
  assert.equal(planBySlug("unknown"), undefined);
  assert.equal(invitationTopic("/fr" + planPath("airport")), "transportation");
  assert.equal(invitationTopic(planPath("nightlife")), "nightclubs");
  assert.equal(invitationTopic(planPath("pool")), "villas");
  for (const copy of Object.values(drafts)) assert.ok(copy.itinerary.includes("{days}"));
});

test("each itinerary starts at arrival and ends with departure", () => {
  for (const [duration, indices] of Object.entries(itineraryDays)) {
    assert.equal(indices.length, Number(duration));
    assert.equal(new Set(indices).size, indices.length);
    assert.equal(indices[0], 0);
    assert.equal(indices.at(-1), 6);
  }
});

test("pool recommendations require explicit localized private pool wording", () => {
  const villa = (subtitle: string) => ({ type: "VILLA", title: "Villa", thumbnail: "image", uniqueCode: "villa", subtitle } as HomeProduct);
  for (const wording of ["private swimming pool", "piscine privée", "piscina privada", "piscina privativa", "piscina privata", "eigenem Pool"]) {
    const match = villa(wording);
    const home = { villa: [villa("private chef, heated pool"), villa("pool"), match] };
    assert.deepEqual(planSelection("pool", home).items, [match]);
  }
  assert.deepEqual(planSelection("pool", {}).items, []);
  assert.equal(planSelection("pool", {}).categories[0].category, "villas");
});
