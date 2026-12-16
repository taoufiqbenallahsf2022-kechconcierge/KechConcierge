import { Text } from "./Typography";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { TripItem, Cart, money, validDates } from "../lib/domain";
import { useSession } from "../lib/session";
import { useT } from "../lib/i18n";
import { Button, Photo, styles, colors } from "./ui";
import { DateField } from "./DateField";
export default function TripItemCard({
  item,
  disabled,
  onUpdate,
  onRemove,
}: {
  item: TripItem;
  disabled: boolean;
  onUpdate: (cart: Cart) => void;
  onRemove: () => void;
}) {
  const { api, locale } = useSession(),
    t = useT();
  const [edit, setEdit] = useState(false),
    [start, setStart] = useState(item.startDate.slice(0, 10)),
    [end, setEnd] = useState(item.endDate.slice(0, 10)),
    [planId, setPlan] = useState(item.planId),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function save() {
    if (busy) return;
    if (!validDates(start, end)) {
      setError(t("start") + " / " + t("end"));
      return;
    }
    const plan = item.plans?.find((p) => p.id === planId);
    if (item.plans?.length && !plan) {
      setError(t("choosePlan"));
      return;
    }
    setBusy(true);
    try {
      const result = await api<{ cart: Cart }>(
        "/trip-cart/items/" + item.id,
        "PATCH",
        {
          startDate: start,
          endDate: end,
          planId: planId || null,
          planTitle: plan?.title || item.planTitle,
        },
      );
      onUpdate(result.cart);
      setEdit(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <View style={styles.card}>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <View
          style={{
            width: 88,
            height: 88,
            borderRadius: 12,
            overflow: "hidden",
          }}
        >
          <Photo uri={item.image} label={item.productName} height={88} />
        </View>
        <View style={{ flex: 1, gap: 5 }}>
          <Text
            style={{
              color: colors.ink,
              fontSize: 15,
              lineHeight: 21,
              fontWeight: "600",
            }}
          >
            {item.productName}
          </Text>
          {!!item.planTitle && (
            <Text style={styles.muted}>{item.planTitle}</Text>
          )}
          <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 18 }}>
            {new Date(
              item.startDate.slice(0, 10) + "T12:00:00",
            ).toLocaleDateString(locale, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
            {" → "}
            {new Date(
              item.endDate.slice(0, 10) + "T12:00:00",
            ).toLocaleDateString(locale, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </Text>
        </View>
      </View>
      {edit ? (
        <>
          <DateField label={t("start")} value={start} onChange={setStart} />
          <DateField
            label={t("end")}
            value={end}
            onChange={setEnd}
            minimum={start}
          />
          {!!item.plans?.length && (
            <ScrollView horizontal contentContainerStyle={{ gap: 10 }}>
              {item.plans.map((plan) => (
                <Pressable
                  key={plan.id}
                  onPress={() => setPlan(plan.id)}
                  style={[
                    styles.card,
                    {
                      width: 220,
                      borderColor:
                        planId === plan.id ? colors.orange : colors.line,
                    },
                  ]}
                >
                  <Text style={styles.label}>{plan.title}</Text>
                  <Text style={styles.price}>
                    {money(plan.salePrice, locale, plan.currency)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
          <Text style={styles.error}>{error}</Text>
          <Button title={t("save")} busy={busy} onPress={() => void save()} />
          <Button
            secondary
            title={t("back")}
            disabled={busy}
            onPress={() => setEdit(false)}
          />
        </>
      ) : (
        <>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <Pressable
              accessibilityRole="button"
              disabled={disabled}
              accessibilityState={{ disabled }}
              onPress={() => setEdit(true)}
              style={{
                minHeight: 44,
                justifyContent: "center",
                paddingHorizontal: 4,
                opacity: disabled ? 0.5 : 1,
              }}
            >
              <Text
                style={{
                  color: colors.ink,
                  fontSize: 12,
                  fontWeight: "500",
                  textDecorationLine: "underline",
                }}
              >
                {t("plans")}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={disabled}
              accessibilityState={{ disabled }}
              onPress={onRemove}
              style={{
                minHeight: 44,
                justifyContent: "center",
                paddingHorizontal: 4,
                opacity: disabled ? 0.5 : 1,
              }}
            >
              <Text style={{ color: colors.muted, fontSize: 12 }}>
                {t("remove")}
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}
