import CollectionEndCard from "../../components/CollectionEndCard";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Text } from "../../components/Typography";
import { ScrollView, View, Pressable, RefreshControl } from "react-native";
import { router } from "expo-router";
import { useSession } from "../../lib/session";
import { categories, Product } from "../../lib/domain";
import { useResource } from "../../lib/useResource";
import { useT } from "../../lib/i18n";
import { colors, styles, Feedback, Button } from "../../components/ui";
import ProductCard from "../../components/ProductCard";
import Hero from "../../components/Hero";
export default function Home() {
  const { locale } = useSession(),
    t = useT();
  const { data, loading, error, reload } = useResource<
    Record<string, Product[]>
  >("/products/home?lang=" + locale.toUpperCase());
  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 22 }}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={reload}
          tintColor={colors.orange}
        />
      }
    >
      <Hero />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10 }}
      >
        {categories.map((c) => (
          <Pressable
            key={c.type}
            style={styles.pill}
            onPress={() =>
              router.push({ pathname: "/explore", params: { type: c.type } })
            }
          >
            <Text style={styles.label}>
              {c.type === "NIGHTCLUB"
                ? t("nightclubs")
                : t("servicesPage.categories." + c.key + ".label")}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <Feedback error={error} retry={reload} />
      {categories.map((c) => {
        const products = data?.[c.key];
        if (!products?.length) return null;
        return (
          <View key={c.type} style={{ gap: 12 }}>
            <View style={[styles.row, { justifyContent: "space-between" }]}>
              <Text style={[styles.heading, { flexShrink: 1 }]}>
                {c.type === "NIGHTCLUB"
                  ? t("nightclubs")
                  : t("servicesPage.categories." + c.key + ".label")}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: "/explore",
                    params: { type: c.type },
                  })
                }
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                    minHeight: 40,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      color: colors.ink,
                      fontWeight: "500",
                    }}
                  >
                    {t("viewAll")}
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={14}
                    color={colors.muted}
                  />
                </View>
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12 }}
            >
              {products.map((p) => (
                <ProductCard compact key={p.id} product={p} />
              ))}
              <CollectionEndCard
                category={
                  c.type === "NIGHTCLUB"
                    ? t("nightclubs")
                    : t("servicesPage.categories." + c.key + ".label")
                }
                onPress={() =>
                  router.push({
                    pathname: "/explore",
                    params: { type: c.type },
                  })
                }
              />
            </ScrollView>
          </View>
        );
      })}
      <View style={styles.card}>
        <Text style={styles.heading}>Cécile</Text>
        <Text style={styles.body}>{t("aboutPage.ctaDescription")}</Text>
        <Button
          title={t("aboutPage.openConcierge")}
          onPress={() => router.push("/chat/new")}
        />
        <Button
          secondary
          title={t("contact")}
          onPress={() => router.push("/contact")}
        />
      </View>
    </ScrollView>
  );
}
