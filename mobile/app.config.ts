import type { ExpoConfig } from "expo/config";

// The API URL is read at build/start time from EXPO_PUBLIC_API_URL.
// Plain-HTTP backends (local dev) need Android cleartext traffic enabled;
// an https:// backend does not, and release builds then keep it disabled.
const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? "";
const needsCleartext = apiUrl.startsWith("http://");

const config: ExpoConfig = {
  name: "Apna Swad",
  slug: "apna-swad-mobile",
  scheme: "apnaswad",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "light",
  android: {
    package: "com.apnaswad.mobile",
    versionCode: 1,
    adaptiveIcon: {
      backgroundColor: "#FF4500",
      foregroundImage: "./assets/android-icon-foreground.png",
      monochromeImage: "./assets/android-icon-monochrome.png",
    },
    predictiveBackGestureEnabled: true,
  },
  plugins: [
    "expo-router",
    ["expo-splash-screen", { image: "./assets/splash-icon.png", imageWidth: 200, backgroundColor: "#FF4500" }],
    "expo-secure-store",
    ["expo-build-properties", { android: { usesCleartextTraffic: needsCleartext } }],
  ],
  experiments: { typedRoutes: true },
};

export default config;
