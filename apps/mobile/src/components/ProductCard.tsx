import { memo } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { Text } from "./Typography";
import { interaction } from "../lib/telemetry";
import { Product, money } from "../lib/domain";
import { useSession } from "../lib/session";
import { useT, pricingUnit } from "../lib/i18n";
import { Photo, colors } from "./ui";
export function openProduct(product: Product) {
  interaction("click", "product-card", {
    destination: "/" + product.type.toLowerCase() + "/" + product.uniqueCode,
  });
  router.push({
    pathname: "/product/[code]",
    params: { code: product.uniqueCode, type: product.type },
  });
}
function ProductCard({
  product,
  compact = false,
  booking = false,
  grid = false,
}: {
  product: Product;
  compact?: boolean;
  booking?: boolean;
  grid?: boolean;
}) {
  const { locale } = useSession(),
    t = useT();
  const unit = pricingUnit(product.pricingUnit, locale) || product.priceTitle;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={product.title}
      onPress={() => openProduct(product)}
      style={({ pressed }) => ({
        width: compact ? 182 : "100%",
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View style={{ borderRadius: 16, overflow: "hidden" }}>
        <Photo
          uri={product.thumbnail}
          label={product.title}
          height={compact ? 132 : grid ? 155 : 185}
        />
      </View>
      <View style={{ paddingTop: 9, gap: 3 }}>
        <Text
          numberOfLines={2}
          style={{
            fontSize: 14,
            fontWeight: "600",
            lineHeight: 19,
            color: colors.ink,
          }}
        >
          {product.title}
        </Text>
        {!!(product.planTitle || product.subtitle) && (
          <Text
            numberOfLines={1}
            style={{ fontSize: 12, lineHeight: 18, color: colors.muted }}
          >
            {product.planTitle || product.subtitle}
          </Text>
        )}
        {!!product.address && !grid && (
          <Text
            numberOfLines={1}
            style={{ fontSize: 12, lineHeight: 17, color: colors.muted }}
          >
            {product.address}
          </Text>
        )}
        <Text
          style={{
            color: colors.ink,
            fontWeight: "600",
            fontSize: 14,
            lineHeight: 20,
            marginTop: 2,
          }}
        >
          {product.priceEuro == null
            ? t("onRequest")
            : t("from") + " " + money(product.priceEuro, locale)}
        </Text>
        {!!unit &&
          !/^(starting from|from|à partir de|desde|a partire da|ab)$/i.test(
            unit.trim(),
          ) && (
            <Text
              numberOfLines={1}
              style={{ fontSize: 11, lineHeight: 16, color: colors.muted }}
            >
              {unit}
            </Text>
          )}
        {booking && (
          <View
            style={{
              backgroundColor: colors.orange,
              paddingVertical: 8,
              borderRadius: 10,
              alignItems: "center",
              marginTop: 5,
            }}
          >
            <Text style={{ color: "white", fontWeight: "600", fontSize: 12 }}>
              {t("book")}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}
export default memo(ProductCard);
