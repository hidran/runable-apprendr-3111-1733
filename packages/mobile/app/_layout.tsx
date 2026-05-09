import { Slot } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { theme } from "../lib/theme";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 1000 * 60 * 2, retry: 1 },
  },
});

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <View style={{ flex: 1, backgroundColor: theme.colors.bgPrimary }}>
          <StatusBar style="light" backgroundColor={theme.colors.bgPrimary} />
          <Slot />
        </View>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
