export const locales = ["en", "fr", "es", "pt", "it", "de"] as const;
export type Locale = (typeof locales)[number];
export const categories = [
  {
    slug: "villas",
    type: "VILLA",
    key: "villa",
    label: "Villas",
    icon: "home-outline",
  },
  {
    slug: "beachclubs",
    type: "SWIMMINGPOOL",
    key: "swimmingpool",
    label: "Beach Clubs",
    icon: "water-outline",
  },
  {
    slug: "restaurants",
    type: "RESTAURANT",
    key: "restaurant",
    label: "Restaurants & Rooftops",
    icon: "restaurant-outline",
  },
  {
    slug: "experiences",
    type: "ACTIVITY",
    key: "activity",
    label: "Experiences",
    icon: "compass-outline",
  },
  {
    slug: "transportation",
    type: "TRANSPORTATION",
    key: "transportation",
    label: "Transportation",
    icon: "car-outline",
  },
  {
    slug: "nightclubs",
    type: "NIGHTCLUB",
    key: "nightclub",
    label: "Night Clubs",
    icon: "moon-outline",
  },
] as const;
export type Category = (typeof categories)[number];
export type Plan = {
  id: string;
  title: string;
  description: string;
  salePrice: number;
  currency: string;
  pricingUnit: string | null;
  options: { id: string; title: string }[];
};
export type Product = {
  id: string;
  type: string;
  uniqueCode: string;
  title: string;
  subtitle: string;
  planTitle?: string;
  pricingUnit?: string;
  thumbnail: string;
  thumbnailAlt?: string;
  address: string;
  priceEuro: number | null;
  priceWithDriverEuro?: number | null;
  priceWithDriverLabel?: string;
  priceTitle?: string;
  currency?: string | null;
  description?: string;
  tags?: string[];
  details?: Record<string, unknown>[];
  plans?: Plan[];
  [key: `image${number}`]: string | null | undefined;
};
export type Recommendation = Product & {
  images: string[];
  planTitle?: string;
  pricingUnit?: string;
};
export type Message = {
  id: string;
  message: string;
  senderType: string;
  sendTime: string;
  recommendations?: Recommendation[] | null;
};
export type Chat = {
  id: string;
  title: string;
  status: string;
  managedBy: string;
  advisorTyping: boolean;
  unread: boolean;
  messages: Message[];
  updatedDate: string;
};
export type Profile = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  mobilePhone?: string;
  country?: string;
  language?: string;
  emailVerified?: boolean;
};
export type TripItem = {
  id: string;
  productId: string;
  productType: string;
  productName: string;
  category: string;
  image: string | null;
  planId: string | null;
  planTitle: string | null;
  plans?: Plan[];
  startDate: string;
  endDate: string;
};
export type Cart = { id: string; items: TripItem[]; status: string };
export function categoryFor(type: string) {
  return categories.find((c) => c.type === type);
}
export function money(
  amount: number | null | undefined,
  locale: string,
  currency = "EUR",
) {
  if (amount == null) return null;
  const code = currency.trim() === "€" ? "EUR" : currency.trim().toUpperCase();
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return (
      new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(
        amount,
      ) +
      " " +
      currency
    );
  }
}
export function productImages(product: Product) {
  return [
    ...new Set(
      [
        product.thumbnail,
        ...Array.from({ length: 50 }, (_, i) => product[`image${i + 1}`]),
      ].filter((x): x is string => Boolean(x)),
    ),
  ];
}
export function validDates(start: string, end: string, today = new Date()) {
  const parse = (input: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input)) return null;
    const [year, month, day] = input.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
      ? date
      : null;
  };
  const a = parse(start),
    b = parse(end);
  const minimum = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  return !!a && !!b && a >= minimum && b >= a;
}
export function cleanText(text = "") {
  return text
    .replace(/<br\s*\/?\s*>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .trim();
}
