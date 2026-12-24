import React, { useEffect, useState } from "react";

import { Ionicons } from "@expo/vector-icons";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import * as SecureStore from "expo-secure-store";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import { FONTS } from "./src/constants/fonts";
import { HistoryScreen } from "./src/screens/HistoryScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { LoginScreen } from "./src/screens/LoginScreen";
import { LogVisitScreen } from "./src/screens/LogVisitScreen";
import type { UserSession } from "./src/types/visit";

const TOKEN_KEY = "meezan_mobile_token";
const USER_KEY = "meezan_mobile_user";

type TabKey = "home" | "log" | "history";

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const [booting, setBooting] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserSession | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("home");
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    void (async () => {
      try {
        const [savedToken, savedUser] = await Promise.all([
          SecureStore.getItemAsync(TOKEN_KEY),
          SecureStore.getItemAsync(USER_KEY),
        ]);
        if (savedToken && savedUser) {
          setToken(savedToken);
          setUser(JSON.parse(savedUser) as UserSession);
        }
      } catch {
        // Ignore storage read error on boot
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  const handleLoginSuccess = async (newToken: string, newUser: UserSession) => {
    setToken(newToken);
    setUser(newUser);
    await Promise.all([
      SecureStore.setItemAsync(TOKEN_KEY, newToken),
      SecureStore.setItemAsync(USER_KEY, JSON.stringify(newUser)),
    ]);
  };

  const handleLogout = async () => {
    setToken(null);
    setUser(null);
    setActiveTab("home");
    await Promise.all([SecureStore.deleteItemAsync(TOKEN_KEY), SecureStore.deleteItemAsync(USER_KEY)]);
  };

  const handleVisitSubmitted = () => {
    setRefreshTrigger((n) => n + 1);
    setActiveTab("history");
  };

  if (booting || !fontsLoaded) {
    return (
      <SafeAreaProvider>
        <View style={styles.center}>
          <ActivityIndicator color="#047857" size="large" />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <StatusBar style="dark" />
        {!token || !user ? (
          <LoginScreen onLoginSuccess={handleLoginSuccess} />
        ) : (
          <View style={styles.main}>
            <View style={styles.content}>
              {activeTab === "home" && (
                <HomeScreen
                  token={token}
                  user={user}
                  refreshTrigger={refreshTrigger}
                  onStartVisit={() => setActiveTab("log")}
                  onLogout={handleLogout}
                />
              )}
              {activeTab === "log" && <LogVisitScreen token={token} onVisitSubmitted={handleVisitSubmitted} />}
              {activeTab === "history" && <HistoryScreen token={token} refreshTrigger={refreshTrigger} />}
            </View>

            <View style={styles.tabBar}>
              <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab("home")}>
                <Ionicons
                  name={activeTab === "home" ? "home" : "home-outline"}
                  size={22}
                  color={activeTab === "home" ? "#047857" : "#64748b"}
                />
                <Text style={[styles.tabLabel, activeTab === "home" && styles.tabLabelActive]}>Home</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab("log")}>
                <Ionicons
                  name={activeTab === "log" ? "add-circle" : "add-circle-outline"}
                  size={24}
                  color={activeTab === "log" ? "#047857" : "#64748b"}
                />
                <Text style={[styles.tabLabel, activeTab === "log" && styles.tabLabelActive]}>Log Visit</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab("history")}>
                <Ionicons
                  name={activeTab === "history" ? "list" : "list-outline"}
                  size={22}
                  color={activeTab === "history" ? "#047857" : "#64748b"}
                />
                <Text style={[styles.tabLabel, activeTab === "history" && styles.tabLabelActive]}>History</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8fafc",
  },
  main: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    backgroundColor: "#ffffff",
    paddingVertical: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  tabLabel: {
    fontSize: 11,
    color: "#64748b",
    fontFamily: FONTS.medium,
  },
  tabLabelActive: {
    color: "#047857",
    fontFamily: FONTS.bold,
  },
});
