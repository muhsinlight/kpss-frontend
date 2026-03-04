import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { PomodoroProvider } from "../context/PomodoroContext";
import { SocialProvider } from "../context/SocialContext";

import { ThemeProvider } from "../context/ThemeContext";

function RootLayoutContent() {
  const { isLoading } = useAuth();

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
