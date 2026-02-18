
import { Stack } from "expo-router";
import { AuthProvider } from "../context/AuthContext";
import { PomodoroProvider } from "../context/PomodoroContext";
import { SocialProvider } from "../context/SocialContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <PomodoroProvider>
        <SocialProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </SocialProvider>
      </PomodoroProvider>
    </AuthProvider>
  );
}
