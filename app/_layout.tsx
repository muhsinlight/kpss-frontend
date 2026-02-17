
import { Stack } from "expo-router";
import { AuthProvider } from "../context/AuthContext";
import { PomodoroProvider } from "../context/PomodoroContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <PomodoroProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </PomodoroProvider>
    </AuthProvider>
  );
}
