import type { ConfigContext, ExpoConfig } from "expo/config";
export default ({ config }: ConfigContext): ExpoConfig => {
  const ios = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  return {
    ...config,
    name: config.name || "Moorish Concierge",
    slug: config.slug || "moorish-concierge",
    plugins: [
      ...(config.plugins || []),
      ...(ios
        ? ([
            [
              "@react-native-google-signin/google-signin",
              {
                iosUrlScheme:
                  "com.googleusercontent.apps." +
                  ios.replace(/\.apps\.googleusercontent\.com$/, ""),
              },
            ],
          ] as NonNullable<ExpoConfig["plugins"]>)
        : []),
    ],
  };
};
