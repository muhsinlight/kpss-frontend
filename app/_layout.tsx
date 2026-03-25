import { Ionicons } from "@expo/vector-icons";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { PomodoroProvider } from "../context/PomodoroContext";
import { SocialProvider } from "../context/SocialContext";
import { ThemeProvider } from "../context/ThemeContext";

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

function RootLayoutContent() {  
  const { isLoading } = useAuth();
  const [fontsLoaded, fontError] = useFonts({
    ...Ionicons.font,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      // Hide the splash screen after the fonts have loaded (or errored) and the auth is ready.
      if (!isLoading) {
        SplashScreen.hideAsync();
      }
    }
  }, [fontsLoaded, fontError, isLoading]);

  // If fonts haven't loaded yet, keep showing nothing (splash screen is visible)
  // or a custom loading view.
  if (!fontsLoaded && !fontError) {
    return null;
  }

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0A0A0F' }}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <PomodoroProvider>
          <SocialProvider>
            <RootLayoutContent />
          </SocialProvider>
        </PomodoroProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
