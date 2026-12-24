import React, { useCallback, useEffect, useState } from "react";

import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { FONTS } from "../constants/fonts";
import { getDemoSummary } from "../services/demoStore";
import type { RepSummary, UserSession } from "../types/visit";

interface HomeScreenProps {
  token: string;
  user: UserSession;
  refreshTrigger: number;
  onStartVisit: () => void;
  onLogout: () => void;
}

export function HomeScreen({ token, user, refreshTrigger, onStartVisit, onLogout }: HomeScreenProps) {
  const [summary, setSummary] = useState<RepSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadSummary = useCallback(async () => {
    setSummary(getDemoSummary());
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    void refreshTrigger;
    loadSummary();
  }, [loadSummary, refreshTrigger]);

  const onRefresh = () => {
    setRefreshing(true);
    loadSummary();
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user.name}</Text>
          <Text numberOfLines={1} style={styles.userEmail}>
            {user.email}
          </Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.ctaCard} onPress={onStartVisit}>
        <Text style={styles.ctaTitle}>+ Log New Doorstep Visit</Text>
        <Text style={styles.ctaSub}>Capture GPS, record pitch, select status &amp; enter 500ml pack sales</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Today&apos;s Campaign Summary</Text>

      {loading ? (
        <ActivityIndicator color="#047857" style={{ marginTop: 24 }} />
      ) : (
        <View style={styles.grid}>
          <View style={styles.gridRow}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Households Visited</Text>
              <Text style={styles.statValue}>{summary?.totalVisits ?? 0}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Productive Visits</Text>
              <Text style={[styles.statValue, { color: "#047857" }]}>{summary?.productiveCount ?? 0}</Text>
            </View>
          </View>
          <View style={styles.gridRow}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>500ml Packs Sold</Text>
              <Text style={styles.statValue}>{summary?.totalPacksSold ?? 0}</Text>
              <Text style={styles.statHint}>{summary?.totalLiters ?? 0} Litres</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Conversion Rate</Text>
              <Text style={styles.statValue}>{summary?.conversionRate ?? 0}%</Text>
              <Text style={styles.statHint}>Rs. {(summary?.totalRevenuePkr ?? 0).toLocaleString()}</Text>
            </View>
          </View>
        </View>
      )}

      {summary && !summary.dbConfigured && (
        <View style={styles.warnBox}>
          <Text style={styles.warnText}>
            Backend database (Supabase) is not connected yet. Add DATABASE_URL in .env.local to sync live visits.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    width: "100%",
  },
  container: {
    width: "100%",
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  headerInfo: {
    flex: 1,
    paddingRight: 12,
  },
  greeting: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: "#64748b",
  },
  userName: {
    fontSize: 20,
    fontFamily: FONTS.bold,
    color: "#0f172a",
  },
  userEmail: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: "#64748b",
  },
  logoutBtn: {
    flexShrink: 0,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#ffffff",
  },
  logoutText: {
    fontSize: 12,
    fontFamily: FONTS.semiBold,
    color: "#475569",
  },
  ctaCard: {
    backgroundColor: "#047857",
    borderRadius: 14,
    padding: 18,
    marginBottom: 20,
  },
  ctaTitle: {
    color: "#ffffff",
    fontSize: 18,
    fontFamily: FONTS.bold,
  },
  ctaSub: {
    color: "#d1fae5",
    fontSize: 13,
    fontFamily: FONTS.regular,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: "#0f172a",
    marginBottom: 12,
  },
  grid: {
    gap: 12,
  },
  gridRow: {
    flexDirection: "row",
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  statLabel: {
    fontSize: 12,
    fontFamily: FONTS.medium,
    color: "#64748b",
    marginBottom: 6,
  },
  statValue: {
    fontSize: 26,
    fontFamily: FONTS.bold,
    color: "#0f172a",
  },
  statHint: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: "#64748b",
    marginTop: 2,
  },
  warnBox: {
    marginTop: 16,
    backgroundColor: "#fffbeb",
    borderColor: "#fde68a",
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  warnText: {
    fontSize: 12,
    color: "#92400e",
  },
});
