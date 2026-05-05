import { Ionicons } from "@expo/vector-icons";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { PomodoroProvider } from "../context/PomodoroContext";
import { ProfileProvider } from "../context/ProfileContext";
import { SocialProvider } from "../context/SocialContext";
import { ThemeProvider } from "../context/ThemeContext";
import { QueryProvider } from "../context/QueryContext";


SplashScreen.preventAutoHideAsync();

function RootLayoutContent() {  
  const { isLoading: authLoading } = useAuth();
  const [fontsLoaded, fontError] = useFonts({
    ...Ionicons.font,
  });

  const isReady = (fontsLoaded || fontError) && !authLoading;

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isReady]);

  if (!isReady) {
    if (fontsLoaded || fontError) {

      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#07070B' }}>
          <ActivityIndicator size="large" color="#6C63FF" />
        </View>
      );
    }

    return null;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <QueryProvider>
      <ThemeProvider>
        <AuthProvider>
          <PomodoroProvider>
            <ProfileProvider>
              <SocialProvider>
                <RootLayoutContent />
              </SocialProvider>
            </ProfileProvider>
          </PomodoroProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}
