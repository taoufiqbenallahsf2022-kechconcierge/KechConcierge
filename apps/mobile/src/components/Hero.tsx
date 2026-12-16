import { Text } from "./Typography";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  AppState,
  ImageBackground,
  ScrollView,
  View,
} from "react-native";
import { useFocusEffect, router } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { useSession } from "../lib/session";
import { useResource } from "../lib/useResource";
import { Button, colors } from "./ui";
import { useT } from "../lib/i18n";
import { openContentLink } from "../lib/links";
type Slide = {
  id: string;
  mediaType: string;
  mediaUrl: string;
  title: string;
  eyebrow: string;
  description: string;
  buttonLabel: string;
  buttonUrl: string;
};
function Video({ uri, active }: { uri: string; active: boolean }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.muted = true;
  });
  useEffect(() => {
    if (active && AppState.currentState === "active") player.play();
    else player.pause();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active" && active) player.play();
      else player.pause();
    });
    return () => sub.remove();
  }, [player, active]);
  return (
    <VideoView
      player={player}
      nativeControls={false}
      contentFit="cover"
      style={{ position: "absolute", inset: 0 }}
    />
  );
}
export default function Hero() {
  const { locale } = useSession(),
    t = useT();
  const { data } = useResource<{
    heroSlides: Slide[];
    settings: { durationMs: number };
  }>("/website-configuration/hero?lang=" + locale);
  const [width, setWidth] = useState(0),
    [index, setIndex] = useState(0),
    [focused, setFocused] = useState(false),
    [reduced, setReduced] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduced,
    );
    return () => sub.remove();
  }, []);
  const slides = data?.heroSlides?.length
    ? data.heroSlides
    : [
        {
          id: "intro",
          mediaType: "IMAGE",
          mediaUrl: "",
          title: t("aboutPage.title"),
          eyebrow: "MOORISH CONCIERGE",
          description: t("footer.slogan"),
          buttonLabel: t("explore"),
          buttonUrl: "/services",
        },
      ];
  useEffect(() => {
    if (reduced || !focused || slides.length < 2 || !width) return;
    const timer = setTimeout(
      () => {
        if (AppState.currentState === "active") {
          const next = (index + 1) % slides.length;
          scroll.current?.scrollTo({ x: width * next, animated: true });
          setIndex(next);
        }
      },
      Math.max(3000, data?.settings?.durationMs || 7000),
    );
    return () => clearTimeout(timer);
  }, [
    data?.settings?.durationMs,
    focused,
    index,
    reduced,
    slides.length,
    width,
  ]);
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{
        borderRadius: 20,
        overflow: "hidden",
        backgroundColor: "#243D43",
      }}
    >
      <ScrollView
        ref={scroll}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) =>
          setIndex(
            Math.round(e.nativeEvent.contentOffset.x / Math.max(1, width)),
          )
        }
      >
        {slides.map((slide, i) => {
          const content = (
            <View
              style={{
                padding: 22,
                paddingTop: 35,
                gap: 12,
                backgroundColor: "rgba(0,0,0,.38)",
                minHeight: 310,
                justifyContent: "flex-end",
              }}
            >
              <Text
                style={{
                  color: "#FFD7B9",
                  fontSize: 12,
                  fontWeight: "700",
                  letterSpacing: 2,
                }}
              >
                {slide.eyebrow}
              </Text>
              <Text
                style={{
                  color: "white",
                  fontSize: 26,
                  lineHeight: 32,
                  fontWeight: "800",
                }}
              >
                {slide.title}
              </Text>
              <Text style={{ color: "white", fontSize: 13, lineHeight: 20 }}>
                {slide.description}
              </Text>
              <Button
                title={slide.buttonLabel || t("explore")}
                onPress={() =>
                  slide.buttonUrl
                    ? openContentLink(slide.buttonUrl)
                    : router.push("/explore")
                }
              />
            </View>
          );
          return (
            <View key={slide.id} style={{ width: width || 320 }}>
              {slide.mediaType === "VIDEO" ? (
                <>
                  <Video
                    uri={slide.mediaUrl}
                    active={focused && index === i && !reduced}
                  />
                  {content}
                </>
              ) : (
                <ImageBackground
                  source={slide.mediaUrl ? { uri: slide.mediaUrl } : undefined}
                  resizeMode="cover"
                >
                  {content}
                </ImageBackground>
              )}
            </View>
          );
        })}
      </ScrollView>
      {slides.length > 1 && (
        <View
          style={{
            position: "absolute",
            top: 18,
            right: 18,
            flexDirection: "row",
            gap: 5,
          }}
        >
          {slides.map((slide, i) => (
            <View
              key={slide.id}
              style={{
                width: i === index ? 18 : 5,
                height: 5,
                borderRadius: 5,
                backgroundColor: i === index ? colors.orange : "#FFFFFF99",
              }}
            />
          ))}
        </View>
      )}
    </View>
  );
}
