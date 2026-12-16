export type Language = "en" | "fr" | "es" | "de" | "it" | "pt";
export type PageText = {
  title: string;
  category: string;
  intro: string;
  seoTitle: string;
  seoDescription: string;
  photo: string;
  tip: string;
  sections: { title: string; text: string }[];
};

export type EditorialPage = {
  kind: "blog" | "service";
  slug: string;
  topic: string;
  plan: string;
  cover: string;
  products: string[];
  sources: [string, string][];
  locales: Record<Language, PageText>;
};

export type EditorEntry = {
  draft: EditorialPage;
  builtin: boolean;
  revision: number;
  live: boolean;
  changed: boolean;
  updatedAt: string | null;
  publishedAt: string | null;
};
export type PublishedPage = Omit<EditorialPage, "locales"> & { text: PageText; publishedAt: string };
