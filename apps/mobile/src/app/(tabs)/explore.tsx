import SearchBar from "../../components/SearchBar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useWindowDimensions,
  FlatList,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { Text } from "../../components/Typography";
import { useEffect, useRef, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { categories, Product } from "../../lib/domain";
import { useSession } from "../../lib/session";
import { useT } from "../../lib/i18n";
import { styles, colors, Feedback } from "../../components/ui";
import ProductCard from "../../components/ProductCard";
export default function Explore() {
  const { type: requested } = useLocalSearchParams<{ type?: string }>(),
    { locale } = useSession();
  const type = categories.find((c) => c.type === requested)?.type || "VILLA";
  return <Catalog key={type + locale} type={type} />;
}
function Catalog({ type }: { type: string }) {
  const insets = useSafeAreaInsets(),
    { width } = useWindowDimensions(),
    columns = width < 350 ? 1 : 2;
  const { api, locale } = useSession(),
    t = useT();
  const [items, setItems] = useState<Product[]>([]),
    [page, setPage] = useState(1),
    [totalPages, setTotalPages] = useState(1),
    [loading, setLoading] = useState(true),
    [error, setError] = useState<string | null>(null),
    [query, setQuery] = useState(""),
    [retry, setRetry] = useState(0);
  const [searchItems, setSearchItems] = useState<Product[] | null>(null);
  const searching = Boolean(
    query.trim() && totalPages > 1 && searchItems === null,
  );
  useEffect(() => {
    if (!searching) return;
    const controller = new AbortController();
    (async () => {
      const all: Product[] = [];
      for (let page = 1; page <= totalPages; page++) {
        const result = await api<{ items: Product[] }>(
          "/products/" +
            type +
            "?lang=" +
            locale.toUpperCase() +
            "&page=" +
            page,
          "GET",
          undefined,
          controller.signal,
        );
        all.push(...result.items);
      }
      if (!controller.signal.aborted) setSearchItems(all);
    })().catch((error) => {
      if (!controller.signal.aborted) {
        setError(error.message);
        setSearchItems([]);
      }
    });
    return () => controller.abort();
  }, [api, type, locale, totalPages, searching]);
  const pending = useRef(true);
  const night = type === "NIGHTCLUB";
  useEffect(() => {
    const controller = new AbortController();
    pending.current = true;
    api<{ items: Product[]; totalPages: number }>(
      "/products/" + type + "?lang=" + locale.toUpperCase() + "&page=" + page,
      "GET",
      undefined,
      controller.signal,
    )
      .then((result) => {
        if (controller.signal.aborted) return;
        setItems((old) =>
          page === 1
            ? result.items
            : [
                ...old,
                ...result.items.filter((p) => !old.some((o) => o.id === p.id)),
              ],
        );
        setTotalPages(result.totalPages);
        setError(null);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          pending.current = false;
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [api, type, locale, page, retry]);
  const retryLoad = () => {
    setLoading(true);
    setError(null);
    setSearchItems(null);
    setRetry((v) => v + 1);
  };
  return (
    <View style={[styles.page, night && { backgroundColor: colors.night }]}>
      <SearchBar value={query} onChange={setQuery} />
      <ScrollView
        horizontal
        style={{ flexGrow: 0, flexShrink: 0, height: 58 }}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          gap: 8,
          paddingHorizontal: 16,
          alignItems: "center",
        }}
      >
        {categories.map((c) => (
          <Pressable
            key={c.type}
            accessibilityRole="button"
            accessibilityState={{ selected: type === c.type }}
            onPress={() => router.setParams({ type: c.type })}
            style={[
              styles.pill,
              type === c.type && {
                backgroundColor: colors.orange,
                borderColor: colors.orange,
              },
            ]}
          >
            <Text
              style={{
                color: type === c.type ? "white" : colors.ink,
                fontWeight: "600",
              }}
            >
              {c.type === "NIGHTCLUB"
                ? t("nightclubs")
                : t("servicesPage.categories." + c.key + ".label")}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <FlatList
        style={{ flex: 1 }}
        key={columns}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? { gap: 12 } : undefined}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        data={(searchItems || items).filter((p) =>
          (p.title + " " + p.subtitle + " " + p.address)
            .toLowerCase()
            .includes(query.toLowerCase()),
        )}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{
          padding: 16,
          paddingTop: 0,
          gap: 20,
          paddingBottom: Math.max(16, insets.bottom) + 24,
        }}
        renderItem={({ item }) => (
          <View
            style={{
              flex: 1,
              maxWidth: columns === 2 ? (width - 44) / 2 : undefined,
            }}
          >
            <ProductCard product={item} grid={columns === 2} />
          </View>
        )}
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (!pending.current && !error && !searchItems && page < totalPages) {
            pending.current = true;
            setLoading(true);
            setPage((p) => p + 1);
          }
        }}
        refreshing={loading && page === 1}
        onRefresh={() => {
          setPage(1);
          retryLoad();
        }}
        ListEmptyComponent={!loading && !error ? <Feedback empty /> : undefined}
        ListFooterComponent={
          <Feedback
            loading={loading || searching}
            error={error}
            retry={retryLoad}
          />
        }
      />
    </View>
  );
}
