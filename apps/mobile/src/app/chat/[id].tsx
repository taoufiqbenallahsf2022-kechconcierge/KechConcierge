import { useHeaderHeight } from "expo-router/react-navigation";
import { Text, TextInput } from "../../components/Typography";
import { useCallback, useRef, useState } from "react";
import {
  AppState,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import {
  Stack,
  router,
  useFocusEffect,
  useLocalSearchParams,
} from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Chat, Message } from "../../lib/domain";
import { useSession } from "../../lib/session";
import { useT } from "../../lib/i18n";
import { CECILE_IMAGE } from "../../lib/config";
import { colors, styles, Feedback } from "../../components/ui";
import ProductCard from "../../components/ProductCard";
import MessageText from "../../components/MessageText";
const greetings: Record<string, string> = {
  en: "Hi, I’m Cécile, your AI assistant at Moorish Concierge 😊 A dream villa, a night out or a Marrakech adventure? Tell me what you have in mind!",
  fr: "Bonjour, je suis Cécile, votre assistante IA chez Moorish Concierge 😊 Une villa de rêve, une soirée ou une aventure à Marrakech ? Dites-moi ce qui vous ferait plaisir !",
  es: "¡Hola! Soy Cécile, tu asistente de IA en Moorish Concierge 😊 ¿Una villa, una noche especial o una aventura en Marrakech?",
  pt: "Olá! Sou a Cécile, a sua assistente de IA na Moorish Concierge 😊 Uma villa, uma saída ou uma aventura em Marraquexe?",
  it: "Ciao! Sono Cécile, la tua assistente IA di Moorish Concierge 😊 Una villa, una serata o un’avventura a Marrakech?",
  de: "Hallo! Ich bin Cécile, Ihre KI-Assistentin bei Moorish Concierge 😊 Eine Villa, ein Abend in der Stadt oder ein Abenteuer in Marrakesch?",
};
export default function Conversation() {
  const { id } = useLocalSearchParams<{ id: string }>(),
    { identity } = useSession();
  return <ConversationContent key={id + identity.journeyId} id={id} />;
}
function ConversationContent({ id }: { id: string }) {
  const headerHeight = useHeaderHeight();
  const nearBottom = useRef(true);
  const { api, locale } = useSession(),
    t = useT();
  const [chat, setChat] = useState<Chat | null>(null),
    [draft, setDraft] = useState(""),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(id !== "new"),
    [sending, setSending] = useState(false);
  const list = useRef<FlatList<Message>>(null),
    pending = useRef(false),
    typingAt = useRef(0);
  useFocusEffect(
    useCallback(() => {
      let alive = true,
        loadingRequest = false;
      const controller = new AbortController();
      const poll = async () => {
        if (
          id === "new" ||
          loadingRequest ||
          AppState.currentState !== "active"
        )
          return;
        loadingRequest = true;
        try {
          const result = await api<{ chat: Chat }>(
            "/chats/" + encodeURIComponent(id),
            "GET",
            undefined,
            controller.signal,
          );
          if (alive) {
            setChat(result.chat);
            setError("");
          }
        } catch (e) {
          if (alive && !controller.signal.aborted)
            setError((e as Error).message);
        } finally {
          loadingRequest = false;
          if (alive) setLoading(false);
        }
      };
      void poll();
      const timer = setInterval(() => void poll(), 3000),
        sub = AppState.addEventListener("change", (s) => {
          if (s === "active") void poll();
        });
      return () => {
        alive = false;
        controller.abort();
        clearInterval(timer);
        sub.remove();
      };
    }, [api, id]),
  );
  async function send() {
    const message = draft.trim();
    if (!message || pending.current) return;
    pending.current = true;
    nearBottom.current = true;
    setSending(true);
    setError("");
    try {
      if (id === "new") {
        const result = await api<{ chat: Chat }>("/chats", "POST", {
          message,
          language: locale,
        });
        setDraft("");
        router.replace({
          pathname: "/chat/[id]",
          params: { id: result.chat.id },
        });
      } else {
        const result = await api<{ message: Message }>(
          "/chats/" + encodeURIComponent(id) + "/messages",
          "POST",
          { message },
        );
        setChat((c) =>
          c ? { ...c, messages: [...c.messages, result.message] } : c,
        );
        setDraft("");
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      pending.current = false;
      setSending(false);
    }
  }
  const title = chat?.title || "Cécile",
    messages = chat?.messages || [
      {
        id: "welcome",
        message: greetings[locale],
        senderType: "AI",
        sendTime: new Date().toISOString(),
      },
    ];
  const closed = chat?.status === "CLOSED";
  return (
    <SafeAreaView edges={["bottom"]} style={styles.page}>
      <Stack.Screen
        options={{
          title,
          headerRight: () =>
            title === "Cécile" ? (
              <Image
                source={{ uri: CECILE_IMAGE }}
                style={{ width: 35, height: 35, borderRadius: 18 }}
              />
            ) : null,
        }}
      />
      <KeyboardAvoidingView
        style={{ flex: 1, minHeight: 0 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={headerHeight}
      >
        <Feedback loading={loading} />
        <FlatList
          ref={list}
          style={{ flex: 1, minHeight: 0 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={
            Platform.OS === "ios" ? "interactive" : "on-drag"
          }
          onScroll={(event) => {
            const { contentOffset, layoutMeasurement, contentSize } =
              event.nativeEvent;
            nearBottom.current =
              contentOffset.y + layoutMeasurement.height >=
              contentSize.height - 80;
          }}
          scrollEventThrottle={100}
          onLayout={() => {
            if (nearBottom.current)
              list.current?.scrollToEnd({ animated: false });
          }}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{
            padding: 16,
            gap: 14,
            flexGrow: 1,
            justifyContent: "flex-end",
          }}
          onContentSizeChange={() => {
            if (nearBottom.current)
              list.current?.scrollToEnd({ animated: false });
          }}
          renderItem={({ item }) => {
            const mine = ["VISITOR", "INDIVIDUAL"].includes(item.senderType);
            return (
              <View
                style={{
                  alignSelf: mine ? "flex-end" : "flex-start",
                  maxWidth: mine ? "87%" : "100%",
                  minWidth: 80,
                  borderRadius: 22,
                  padding: 15,
                  backgroundColor: mine ? colors.orange : "white",
                  borderWidth: mine ? 0 : 1,
                  borderColor: colors.line,
                }}
              >
                <MessageText text={item.message} mine={mine} />
                {!!item.recommendations?.length && (
                  <View style={{ gap: 9, marginTop: 12 }}>
                    <Text style={styles.eyebrow}>{t("selected")}</Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ gap: 10 }}
                    >
                      {item.recommendations.map((p, i) => (
                        <ProductCard
                          key={p.id + "-" + i}
                          compact
                          booking
                          product={{
                            ...p,
                            thumbnail: p.images?.[0] || p.thumbnail,
                          }}
                        />
                      ))}
                    </ScrollView>
                  </View>
                )}
                <Text
                  style={{
                    fontSize: 10,
                    color: mine ? "#FFE2CB" : colors.muted,
                    alignSelf: "flex-end",
                    marginTop: 8,
                  }}
                >
                  {new Date(item.sendTime).toLocaleTimeString(locale, {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Text>
              </View>
            );
          }}
        />
        {chat?.advisorTyping && (
          <Text
            style={[styles.muted, { paddingHorizontal: 20, paddingBottom: 8 }]}
          >
            {title} …
          </Text>
        )}
        {!!error && (
          <Text
            accessibilityRole="alert"
            style={[styles.error, { padding: 12 }]}
          >
            {error}
          </Text>
        )}
        <View
          style={{
            flexDirection: "row",
            flexShrink: 0,
            gap: 10,
            padding: 12,
            borderTopWidth: 1,
            borderTopColor: colors.line,
            backgroundColor: "white",
            alignItems: "flex-end",
          }}
        >
          <TextInput
            accessibilityLabel={t("send")}
            placeholder={t("send") + "…"}
            editable={!sending && !closed}
            onFocus={() => {
              nearBottom.current = true;
            }}
            value={draft}
            multiline
            maxLength={5000}
            onChangeText={(text) => {
              setDraft(text);
              if (id !== "new" && Date.now() - typingAt.current > 3500) {
                typingAt.current = Date.now();
                void api(
                  "/chats/" + encodeURIComponent(id) + "/typing",
                  "POST",
                  { typing: Boolean(text.trim()) },
                ).catch(() => {});
              }
            }}
            style={[styles.input, { flex: 1, maxHeight: 130 }]}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("send")}
            disabled={sending || !draft.trim() || closed}
            onPress={() => void send()}
            style={{
              height: 44,
              width: 44,
              borderRadius: 22,
              backgroundColor: colors.orange,
              opacity: sending || !draft.trim() ? 0.45 : 1,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 25, color: "white" }}>↑</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
