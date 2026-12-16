import { Text } from "./Typography";
import { useEffect, useRef, useState } from "react";
import { AppState, Image, Modal, Pressable, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useGlobalSearchParams, usePathname } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSession } from "../lib/session";
import { categories } from "../lib/domain";
import { invitationCopy, InvitationTopic } from "../lib/invitation-copy";
import { CECILE_IMAGE } from "../lib/config";
import { Button, styles } from "./ui";
export default function ChatInvitation() {
  const path = usePathname();
  return <Invitation key={path} path={path} />;
}
function Invitation({ path }: { path: string }) {
  const { identity, locale } = useSession(),
    params = useGlobalSearchParams<{ type?: string }>();
  const [visible, setVisible] = useState(false),
    [topic, setTopic] = useState<InvitationTopic>("general");
  const claimed = useRef(false);
  const text = invitationCopy[locale];
  useEffect(() => {
    let cancelled = false;
    const category = categories.find((c) => c.type === params.type);
    const eligible =
      path === "/" ||
      path === "/explore" ||
      path.startsWith("/product/") ||
      path === "/about";
    if (!eligible) return;
    const timer = setTimeout(async () => {
      if (claimed.current || AppState.currentState !== "active") return;
      try {
        const key = "moorish.mobile.invitation." + identity.visitorId;
        if ((await AsyncStorage.getItem(key)) || cancelled) return;
        await AsyncStorage.setItem(key, "shown");
        if (cancelled) return;
        claimed.current = true;
        setTopic((category?.slug as InvitationTopic) || "general");
        setVisible(true);
      } catch {
        /* Avoid repeated invitations when storage is unavailable. */
      }
    }, 3000);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [path, params.type, identity.visitorId]);
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={() => setVisible(false)}
    >
      <Pressable
        style={{
          flex: 1,
          backgroundColor: "#0006",
          justifyContent: "flex-end",
        }}
        onPress={() => setVisible(false)}
      >
        <Pressable
          onPress={() => {}}
          style={{ backgroundColor: "white", padding: 22, gap: 15 }}
        >
          <SafeAreaView edges={["bottom"]} style={{ gap: 15 }}>
            <View style={styles.row}>
              <Image
                source={{ uri: CECILE_IMAGE }}
                style={{ height: 56, width: 56, borderRadius: 28 }}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.heading}>Cécile</Text>
                <Text style={styles.muted}>{text.assistant}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={text.close}
                onPress={() => setVisible(false)}
              >
                <Text style={{ fontSize: 28 }}>×</Text>
              </Pressable>
            </View>
            <Text style={styles.body}>{text.messages[topic]}</Text>
            <Button
              title={text.cta}
              onPress={() => {
                setVisible(false);
                router.push("/chat/new");
              }}
            />
            <Button
              secondary
              title={text.later}
              onPress={() => setVisible(false)}
            />
          </SafeAreaView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
