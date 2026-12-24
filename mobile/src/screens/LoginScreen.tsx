import React, { useState } from "react";

import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// biome-ignore lint/style/noCommonJs: Metro requires static require for image assets
const meezanLogo = require("../../assets/logo.jpeg");

import { FONTS } from "../constants/fonts";
import type { UserSession } from "../types/visit";

interface LoginScreenProps {
  onLoginSuccess: (token: string, user: UserSession) => void;
}

export function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [email, setEmail] = useState("bilal@meezanoil.com");
  const [password, setPassword] = useState("demo123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    setError(null);

    // Demo mode login — works immediately without backend connection
    setTimeout(() => {
      const cleanEmail = email.trim().toLowerCase();
      const namePart = cleanEmail.split("@")[0] || "Field Rep";
      const displayName =
        cleanEmail === "bilal@meezanoil.com" ? "Bilal Khan" : namePart.charAt(0).toUpperCase() + namePart.slice(1);

      onLoginSuccess("demo-token", {
        id: "AGT-01",
        name: displayName,
        username: namePart,
        email: cleanEmail,
        avatar: "",
        role: "agent",
      });
      setLoading(false);
    }, 300);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
      <View style={styles.card}>
        <Image source={meezanLogo} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Field Representative Login</Text>
        <Text style={styles.subtitle}>
          Sign in to log GPS-verified doorstep visits, voice notes &amp; 500ml pack sales
        </Text>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          placeholder="bilal@meezanoil.com"
          placeholderTextColor="#94a3b8"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          placeholder="Enter your password"
          placeholderTextColor="#94a3b8"
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          disabled={loading}
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleLogin}
        >
          {loading ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.buttonText}>Sign In</Text>}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    shadowColor: "#0f172a",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  logo: {
    width: 180,
    height: 110,
    alignSelf: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontFamily: FONTS.bold,
    color: "#0f172a",
  },
  subtitle: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: "#64748b",
    marginTop: 4,
    marginBottom: 20,
  },
  errorBox: {
    backgroundColor: "#fef2f2",
    borderColor: "#fecaca",
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 14,
  },
  errorText: {
    color: "#b91c1c",
    fontSize: 13,
    fontFamily: FONTS.regular,
  },
  label: {
    fontSize: 13,
    fontFamily: FONTS.semiBold,
    color: "#334155",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: FONTS.regular,
    color: "#0f172a",
    marginBottom: 16,
    backgroundColor: "#ffffff",
  },
  button: {
    backgroundColor: "#047857",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 4,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: FONTS.bold,
  },
});
