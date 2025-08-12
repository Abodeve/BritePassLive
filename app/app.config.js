// app.config.js

export default ({ config }) => {
  return {
    ...config,
    name: "BritePass",
    slug: "britepass",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",

    // ✅ Required for deep linking and navigation
    scheme: "britepass",

    userInterfaceStyle: "automatic",

    // ✅ Enables the new React Native architecture in Expo Go and builds
    newArchEnabled: true,

    ios: {
      supportsTablet: true
    },

    web: {
      bundler: "metro",
      output: "single",
      favicon: "./assets/images/favicon.png"
    },

    plugins: [
      "expo-router",
      [
        "expo-image-picker",
        {
          photosPermission:
            "The app needs access to your photos to let you set a profile picture."
        }
      ]
    ],

    experiments: {
      typedRoutes: true
    },

    extra: {
      expoPublicSupabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
      expoPublicSupabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
    },

    runtimeVersion: {
      policy: "sdkVersion"
    }
  };
};