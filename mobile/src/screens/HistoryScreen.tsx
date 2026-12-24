import React, { useCallback, useEffect, useState } from "react";

import { useAudioPlayer } from "expo-audio";
import * as Linking from "expo-linking";
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { VISIT_STATUS_OPTIONS } from "../constants/campaign";
import { FONTS } from "../constants/fonts";
import { getDemoVisits } from "../services/demoStore";
import type { VisitRecord } from "../types/visit";

type DemoVisitRecord = VisitRecord & {
  audioUri?: string | null;
  audioDurationSec?: number | null;
};

interface HistoryScreenProps {
  token: string;
  refreshTrigger: number;
}

function VoicePlayerButton({ uri, durationSec }: { uri: string; durationSec?: number | null }) {
  const player = useAudioPlayer(uri);
  return (
    <TouchableOpacity
      style={styles.playBtn}
      onPress={() => {
        player.seekTo(0);
        player.play();
      }}
    >
      <Text style={styles.playBtnText}>▶ Play Voice Recording{durationSec ? ` (${durationSec}s)` : ""}</Text>
    </TouchableOpacity>
  );
}

export function HistoryScreen({ refreshTrigger }: HistoryScreenProps) {
  const [visits, setVisits] = useState<DemoVisitRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<DemoVisitRecord | null>(null);

  const loadVisits = useCallback(async () => {
    setVisits(getDemoVisits());
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    void refreshTrigger;
    loadVisits();
  }, [loadVisits, refreshTrigger]);

  const onRefresh = () => {
    setRefreshing(true);
    loadVisits();
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>My Visit History</Text>
        <Text style={styles.subtitle}>Tap a visit to inspect GPS, pitch &amp; voice recording</Text>

        {loading ? (
          <ActivityIndicator color="#047857" style={{ marginTop: 24 }} />
        ) : visits.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No visits logged yet.</Text>
          </View>
        ) : (
          visits.map((visit) => {
            const meta = VISIT_STATUS_OPTIONS.find((o) => o.value === visit.status);
            return (
              <TouchableOpacity key={visit.id} style={styles.card} onPress={() => setSelected(visit)}>
                <View style={styles.cardTop}>
                  <Text style={styles.code}>{visit.visitCode}</Text>
                  <View style={[styles.badge, { backgroundColor: meta?.bgColor ?? "#e2e8f0" }]}>
                    <Text style={[styles.badgeText, { color: meta?.color ?? "#0f172a" }]}>
                      {meta?.label ?? visit.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.area}>
                  {visit.area}
                  {visit.address ? ` • ${visit.address}` : ""}
                </Text>
                <Text numberOfLines={1} style={styles.pitch}>
                  Pitch: {visit.pitchDelivered}
                </Text>

                <View style={styles.cardBottom}>
                  <Text style={styles.packs}>
                    {visit.packsSold} × 500ml packs
                    {visit.audioDurationSec ? ` • 🎙 ${visit.audioDurationSec}s` : ""}
                  </Text>
                  <Text style={styles.time}>
                    {new Date(visit.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      <Modal visible={Boolean(selected)} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {selected && (
              <>
                <Text style={styles.modalTitle}>Visit {selected.visitCode}</Text>
                <Text style={styles.modalMeta}>
                  {selected.area} • {new Date(selected.createdAt).toLocaleString()}
                </Text>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <Text style={styles.detailValue}>{selected.status}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>500ml Packs Sold:</Text>
                  <Text style={styles.detailValue}>{selected.packsSold}</Text>
                </View>
                <View style={styles.detailBlock}>
                  <Text style={styles.detailLabel}>Pitch Delivered:</Text>
                  <Text style={styles.detailValue}>{selected.pitchDelivered}</Text>
                </View>
                <View style={styles.detailBlock}>
                  <Text style={styles.detailLabel}>Customer Response:</Text>
                  <Text style={styles.detailValue}>{selected.customerResponse || "None recorded"}</Text>
                </View>
                <View style={styles.detailBlock}>
                  <Text style={styles.detailLabel}>GPS Coordinates:</Text>
                  <Text style={styles.detailValue}>
                    {selected.latitude.toFixed(6)}, {selected.longitude.toFixed(6)}
                  </Text>
                </View>

                {selected.audioUri ? (
                  <VoicePlayerButton uri={selected.audioUri} durationSec={selected.audioDurationSec} />
                ) : null}

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.mapBtn}
                    onPress={() =>
                      Linking.openURL(`https://maps.google.com/?q=${selected.latitude},${selected.longitude}`)
                    }
                  >
                    <Text style={styles.mapBtnText}>Open in Maps</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.closeBtn} onPress={() => setSelected(null)}>
                    <Text style={styles.closeBtnText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 32,
  },
  title: {
    fontSize: 22,
    fontFamily: FONTS.bold,
    color: "#0f172a",
  },
  subtitle: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: "#64748b",
    marginTop: 2,
    marginBottom: 14,
  },
  emptyBox: {
    padding: 32,
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  emptyText: {
    color: "#64748b",
    fontSize: 14,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 10,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  code: {
    fontSize: 13,
    fontFamily: FONTS.bold,
    color: "#0f172a",
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: FONTS.bold,
  },
  area: {
    fontSize: 13,
    fontFamily: FONTS.semiBold,
    color: "#334155",
  },
  pitch: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: "#64748b",
    marginTop: 2,
  },
  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  packs: {
    fontSize: 12,
    fontFamily: FONTS.bold,
    color: "#047857",
  },
  time: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: "#94a3b8",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.5)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: FONTS.bold,
    color: "#0f172a",
  },
  modalMeta: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: "#64748b",
    marginBottom: 14,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  detailBlock: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  detailLabel: {
    fontSize: 12,
    fontFamily: FONTS.semiBold,
    color: "#64748b",
  },
  detailValue: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: "#0f172a",
    marginTop: 2,
  },
  playBtn: {
    marginTop: 12,
    backgroundColor: "#e0f2fe",
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
  },
  playBtnText: {
    color: "#0369a1",
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  mapBtn: {
    flex: 1,
    backgroundColor: "#047857",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  mapBtnText: {
    color: "#ffffff",
    fontFamily: FONTS.bold,
  },
  closeBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  closeBtnText: {
    color: "#334155",
    fontFamily: FONTS.semiBold,
  },
});
