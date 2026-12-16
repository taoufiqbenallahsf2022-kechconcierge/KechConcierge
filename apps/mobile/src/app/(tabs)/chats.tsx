import { Text } from "../../components/Typography";
import { useCallback } from "react";
import { FlatList, Image, Pressable, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useResource } from "../../lib/useResource";
import { Chat } from "../../lib/domain";
import { CECILE_IMAGE } from "../../lib/config";
import { useT } from "../../lib/i18n";
import { styles, colors, Button, Feedback } from "../../components/ui";
export default function Chats() {
  const t = useT(),
    { data, loading, error, reload } = useResource<{ chats: Chat[] }>("/chats");
  useFocusEffect(
    useCallback(() => {
      reload();
      const timer = setInterval(reload, 15000);
      return () => clearInterval(timer);
    }, [reload]),
  );
  return (
    <View style={styles.page}>
      <View style={{ padding: 18 }}>
        <Button title={t("newChat")} onPress={() => router.push("/chat/new")} />
      </View>
      <FlatList
        data={data?.chats || []}
        keyExtractor={(c) => c.id}
        refreshing={loading}
        onRefresh={reload}
        contentContainerStyle={{ padding: 18, paddingTop: 0, gap: 12 }}
        ListEmptyComponent={
          <Feedback
            loading={loading}
            error={error}
            empty={!loading && !error}
            retry={reload}
          />
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.push({ pathname: "/chat/[id]", params: { id: item.id } })
            }
            style={[styles.card, styles.row]}
          >
            {item.title === "Cécile" ? (
              <Image
                source={{ uri: CECILE_IMAGE }}
                style={{ width: 48, height: 48, borderRadius: 24 }}
              />
            ) : (
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: colors.orange,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontWeight: "700", color: "white" }}>
                  {item.title?.slice(0, 1)}
                </Text>
              </View>
            )}
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.heading}>{item.title}</Text>
              <Text numberOfLines={2} style={styles.muted}>
                {item.messages?.[0]?.message}
              </Text>
            </View>
            {item.unread && (
              <View
                accessibilityLabel="Unread"
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 5,
                  backgroundColor: colors.orange,
                }}
              />
            )}
          </Pressable>
        )}
      />
    </View>
  );
}
