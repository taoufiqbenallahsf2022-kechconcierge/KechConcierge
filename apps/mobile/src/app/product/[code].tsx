import { Text } from "../../components/Typography";
import { interaction, useScrollTracking } from "../../lib/telemetry";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  View,
  useWindowDimensions,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Product,
  productImages,
  money,
  cleanText,
  categoryFor,
} from "../../lib/domain";
import { useSession } from "../../lib/session";
import { useT, pricingUnit } from "../../lib/i18n";
import { useResource } from "../../lib/useResource";
import { colors, styles, Feedback, Button, Photo } from "../../components/ui";
export default function Details() {
  const onScroll = useScrollTracking();
  const { code, type } = useLocalSearchParams<{ code: string; type: string }>(),
    { locale } = useSession(),
    t = useT(),
    { width, height } = useWindowDimensions();
  const {
    data: p,
    loading,
    error,
    reload,
  } = useResource<Product>(
    "/products/details/" +
      encodeURIComponent(code || "") +
      "?lang=" +
      locale.toUpperCase() +
      (type ? "&type=" + encodeURIComponent(type) : ""),
  );
  const { data: cta } = useResource<{
    content: Record<string, Record<string, Record<string, string>>>;
  }>("/website-configuration/product-ctas");
  const [gallery, setGallery] = useState<number | null>(null),
    [index, setIndex] = useState(0);
  if (!p)
    return (
      <View style={styles.page}>
        <Feedback loading={loading} error={error} retry={reload} />
      </View>
    );
  if (!categoryFor(p.type))
    return <Feedback error={t("productDetails.invalidCategory")} />;
  const images = productImages(p),
    night = p.type === "NIGHTCLUB",
    ink = night ? "white" : colors.ink;
  const labels = cta?.content[p.type]?.[locale] || {};
  const book = (planId?: string, action = "book") =>
    router.push({
      pathname: "/booking",
      params: {
        code: p.uniqueCode,
        type: p.type,
        ...(planId ? { planId } : {}),
        action,
      },
    });
  return (
    <View style={[styles.page, night && { backgroundColor: colors.night }]}>
      <ScrollView
        onScroll={onScroll}
        scrollEventThrottle={250}
        contentContainerStyle={{ paddingBottom: 22 }}
      >
        <View>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const next = Math.round(e.nativeEvent.contentOffset.x / width);
              setIndex(next);
              interaction("image_change", "gallery", { index: next });
            }}
          >
            {images.map((uri, i) => (
              <Pressable
                key={uri}
                onPress={() => setGallery(i)}
                style={{ width }}
              >
                <Photo uri={uri} label={p.title} height={250} />
              </Pressable>
            ))}
          </ScrollView>
          {!!images.length && (
            <View
              style={{
                position: "absolute",
                right: 16,
                bottom: 16,
                backgroundColor: "#0009",
                borderRadius: 20,
                paddingHorizontal: 12,
                paddingVertical: 5,
              }}
            >
              <Text style={{ color: "white" }}>
                {index + 1} / {images.length}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.content}>
          <Text style={styles.eyebrow}>{categoryFor(p.type)?.label}</Text>
          <Text style={[styles.title, { color: ink }]}>{p.title}</Text>
          <Text style={styles.muted}>{p.address}</Text>
          <View style={{ gap: 5 }}>
            <Text style={styles.muted}>{t("from")}</Text>
            <Text style={styles.price}>
              {money(p.priceEuro, locale) || t("onRequest")}
            </Text>
            {!!p.priceTitle && <Text style={styles.muted}>{p.priceTitle}</Text>}
            {p.priceWithDriverEuro != null && (
              <Text style={styles.muted}>
                {money(p.priceWithDriverEuro, locale)} ·{" "}
                {p.priceWithDriverLabel || t("header.transportation")}
              </Text>
            )}
          </View>
          <Text style={[styles.heading, { color: ink }]}>{p.subtitle}</Text>
          <Text selectable style={[styles.body, { color: ink }]}>
            {cleanText(p.description)}
          </Text>
          {!!p.tags?.length && (
            <>
              <Text style={[styles.heading, { color: ink }]}>
                {t("productDetails.highlights")}
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {p.tags.map((tag) => (
                  <View key={tag} style={styles.pill}>
                    <Text style={styles.label}>{tag}</Text>
                  </View>
                ))}
              </View>
            </>
          )}
          {!!p.details?.length && (
            <View style={styles.card}>
              {p.details.map((d, i) =>
                typeof d.label === "string" && typeof d.value === "string" ? (
                  <View
                    key={i}
                    style={[
                      styles.row,
                      { justifyContent: "space-between", flexWrap: "wrap" },
                    ]}
                  >
                    <Text style={styles.label}>{d.label}</Text>
                    <Text style={styles.body}>{d.value}</Text>
                  </View>
                ) : null,
              )}
            </View>
          )}
          {!!p.plans?.length && (
            <>
              <Text style={[styles.heading, { color: ink }]}>
                {labels.optionsTitle || t("plans")}
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 12 }}
              >
                {p.plans.map((plan) => (
                  <View
                    key={plan.id}
                    style={[styles.card, { width: Math.min(width - 70, 290) }]}
                  >
                    <Text style={styles.heading}>{plan.title}</Text>
                    <Text style={styles.price}>
                      {money(plan.salePrice, locale, plan.currency)}
                    </Text>
                    {!!plan.pricingUnit && (
                      <Text style={styles.muted}>
                        {pricingUnit(plan.pricingUnit, locale)}
                      </Text>
                    )}
                    <Text style={styles.body}>
                      {cleanText(plan.description)}
                    </Text>
                    {plan.options?.map((o) => (
                      <Text key={o.id} style={styles.body}>
                        ✓ {o.title}
                      </Text>
                    ))}
                    <Button
                      title={labels.optionAction || t("book")}
                      onPress={() => {
                        interaction("plan_change", "plans", {
                          recordId: plan.id,
                        });
                        book(plan.id);
                      }}
                    />
                    <Button
                      secondary
                      title={labels.addToTrip || t("add")}
                      onPress={() => book(plan.id, "trip")}
                    />
                  </View>
                ))}
              </ScrollView>
            </>
          )}
          <Button
            secondary
            title={t("productDetails.openChat")}
            onPress={() => router.push("/chat/new")}
          />
        </View>
      </ScrollView>
      <SafeAreaView
        edges={["bottom"]}
        style={{
          backgroundColor: night ? colors.night : "white",
          padding: 12,
          gap: 8,
          borderTopWidth: 1,
          borderTopColor: colors.line,
        }}
      >
        <Button title={labels.booking || t("book")} onPress={() => book()} />
        <Button
          secondary
          title={labels.addToTrip || t("add")}
          onPress={() => book(undefined, "trip")}
        />
      </SafeAreaView>
      <Modal
        visible={gallery !== null}
        animationType="fade"
        onRequestClose={() => setGallery(null)}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: "#080808" }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("back")}
            onPress={() => setGallery(null)}
            style={{ padding: 20, alignSelf: "flex-end" }}
          >
            <Text style={{ color: "white", fontSize: 26 }}>×</Text>
          </Pressable>
          {gallery !== null && (
            <ScrollView
              horizontal
              pagingEnabled
              contentOffset={{ x: width * gallery, y: 0 }}
              showsHorizontalScrollIndicator={false}
            >
              {images.map((uri) => (
                <View
                  key={uri}
                  style={{
                    width,
                    height: height - 150,
                    justifyContent: "center",
                  }}
                >
                  <Photo
                    uri={uri}
                    label={p.title}
                    height={height - 170}
                    fit="contain"
                  />
                </View>
              ))}
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </View>
  );
}
