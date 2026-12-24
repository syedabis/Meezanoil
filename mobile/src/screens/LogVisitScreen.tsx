import React, { useCallback, useEffect, useState } from "react";

import { Ionicons } from "@expo/vector-icons";
import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from "expo-audio";
import * as Location from "expo-location";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { CAMPAIGN_AREAS, MAX_PACKS_PER_VISIT, VISIT_STATUS_OPTIONS, type VisitStatusType } from "../constants/campaign";
import { FONTS } from "../constants/fonts";
import { addDemoVisit } from "../services/demoStore";

type VisitStep = "start" | "form";

interface LogVisitScreenProps {
  token: string;
  onVisitSubmitted: () => void;
}

export function LogVisitScreen({ token, onVisitSubmitted }: LogVisitScreenProps) {
  const [step, setStep] = useState<VisitStep>("start");

  // GPS state
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [gpsPlaceName, setGpsPlaceName] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Audio recording state
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);
  const [audioReady, setAudioReady] = useState(false);

  // Form state
  const [area, setArea] = useState<string>(CAMPAIGN_AREAS[0]);
  const [address, setAddress] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [status, setStatus] = useState<VisitStatusType | null>(null);
  const [packsSold, setPacksSold] = useState(0);
  const [pitchDelivered, setPitchDelivered] = useState("");
  const [customerResponse, setCustomerResponse] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<{
    visitCode: string;
    statusLabel: string;
    packsSold: number;
    durationSec: number;
  } | null>(null);

  const captureGps = useCallback(async () => {
    setGpsLoading(true);
    setGpsError(null);
    try {
      const { status: permStatus } = await Location.requestForegroundPermissionsAsync();
      if (permStatus !== "granted") {
        setGpsError("Location permission denied. Enable GPS to log visits.");
        return false;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setLatitude(loc.coords.latitude);
      setLongitude(loc.coords.longitude);
      setGpsAccuracy(loc.coords.accuracy ?? null);

      try {
        const places = await Location.reverseGeocodeAsync({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
        if (places[0]) {
          const p = places[0];
          const placeLabel = [p.district || p.subregion, p.city || p.region].filter(Boolean).join(", ");
          const formatted = [p.name, p.street, p.district].filter(Boolean).join(", ");
          setGpsPlaceName(placeLabel || formatted || null);
          if (formatted && !address) setAddress(formatted);
        }
      } catch {
        // Optional reverse geocode
      }
      return true;
    } catch (err) {
      setGpsError(err instanceof Error ? err.message : "Failed to capture GPS");
      return false;
    } finally {
      setGpsLoading(false);
    }
  }, [address]);

  useEffect(() => {
    return () => {
      if (recorderState.isRecording) {
        audioRecorder.stop().catch(() => {
          // Ignore stop errors on unmount
        });
      }
    };
  }, [audioRecorder, recorderState.isRecording]);

  const handleStartVisit = async () => {
    const gpsOk = await captureGps();
    if (!gpsOk && latitude === null) {
      Alert.alert("GPS Required", "Please enable location permission to start a visit.");
      return;
    }

    // Automatically start voice recording when Start Visit is tapped
    try {
      const perm = await AudioModule.requestRecordingPermissionsAsync();
      if (perm.granted) {
        await setAudioModeAsync({
          allowsRecording: true,
          playsInSilentMode: true,
        });
        await audioRecorder.prepareToRecordAsync();
        audioRecorder.record();
        setAudioReady(true);
      } else {
        setAudioReady(false);
      }
    } catch {
      setAudioReady(false);
    }

    setStep("form");
  };

  const handleSelectStatus = (nextStatus: VisitStatusType) => {
    setStatus(nextStatus);
    if (nextStatus === "PRODUCTIVE") {
      setPacksSold((prev) => (prev < 1 ? 1 : prev));
    } else {
      setPacksSold(0);
    }
  };

  const resetAll = async () => {
    if (recorderState.isRecording) {
      try {
        await audioRecorder.stop();
      } catch {
        // Ignore stop errors on reset
      }
    }
    setStep("start");
    setAudioReady(false);
    setAddress("");
    setCustomerName("");
    setCustomerPhone("");
    setStatus(null);
    setPacksSold(0);
    setPitchDelivered("");
    setCustomerResponse("");
  };

  const handleSubmit = async () => {
    if (latitude === null || longitude === null) {
      Alert.alert("GPS Required", "Please capture GPS before submitting.");
      return;
    }
    if (!status) {
      Alert.alert("Visit Status Required", "Please select one of the 4 visit outcomes.");
      return;
    }
    if (status === "PRODUCTIVE" && (packsSold < 1 || packsSold > MAX_PACKS_PER_VISIT)) {
      Alert.alert("Invalid Quantity", `Productive visits require 1 to ${MAX_PACKS_PER_VISIT} (500ml) packs.`);
      return;
    }

    setSubmitting(true);
    try {
      let audioUri: string | null = null;
      let durationSec = 0;

      if (recorderState.isRecording) {
        durationSec = Math.max(1, Math.round((recorderState.durationMillis || 0) / 1000));
        await audioRecorder.stop();
        audioUri = audioRecorder.uri ?? null;
      }

      const finalPacks = status === "PRODUCTIVE" ? packsSold : 0;
      const visitCode = `#MZ-${Math.floor(1000 + Math.random() * 9000)}`;
      const statusLabel = VISIT_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status;

      addDemoVisit({
        id: `demo-${Date.now()}`,
        visitCode,
        agentId: "AGT-01",
        agentName: "Bilal Khan",
        agentEmail: "bilal@meezanoil.com",
        area,
        address: address.trim(),
        customerName: customerName.trim() || null,
        customerPhone: customerPhone.trim() || null,
        status,
        packsSold: finalPacks,
        pitchDelivered: pitchDelivered.trim() || "Meezan Oil 500ml Pack",
        customerResponse: customerResponse.trim(),
        latitude,
        longitude,
        gpsAccuracy,
        whatsappStatus: "SENT",
        createdAt: new Date().toISOString(),
        audioUri,
        audioDurationSec: audioUri ? durationSec : null,
      });

      await resetAll();
      setSubmittedInfo({
        visitCode,
        statusLabel,
        packsSold: finalPacks,
        durationSec: audioUri ? durationSec : 0,
      });
    } catch (err) {
      Alert.alert("Submission Failed", err instanceof Error ? err.message : "Could not save visit");
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (millis: number) => {
    const totalSec = Math.floor(millis / 1000);
    const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const secs = String(totalSec % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  };

  return (
    <>
      {step === "start" ? (
        <View style={styles.stepCenter}>
          <View style={styles.heroCard}>
            <View style={styles.iconCircle}>
              <Ionicons name="mic" size={34} color="#047857" />
            </View>
            <Text style={styles.heroTitle}>Ready for Next Household?</Text>
            <Text style={styles.heroSub}>
              Tap Start Visit to lock GPS and automatically start voice recording while you fill out the visit form.
            </Text>

            {gpsError ? <Text style={styles.gpsError}>{gpsError}</Text> : null}

            <TouchableOpacity
              disabled={gpsLoading}
              style={[styles.primaryBtn, gpsLoading && { opacity: 0.7 }]}
              onPress={handleStartVisit}
            >
              {gpsLoading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.primaryBtnText}>Start Visit</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          {/* Live Voice Recording Banner at Top */}
          <View style={styles.recordingBanner}>
            <View style={styles.recordingLeft}>
              <View style={[styles.recDot, !recorderState.isRecording && { backgroundColor: "#94a3b8" }]} />
              <Text style={styles.recordingLabel}>
                {recorderState.isRecording
                  ? "Voice Recording"
                  : audioReady
                    ? "Recording Stopped"
                    : "Mic Permission Off"}
              </Text>
            </View>
            <Text style={styles.recordingTimer}>{formatTimer(recorderState.durationMillis || 0)}</Text>
          </View>

          <View style={styles.formHeader}>
            <Text style={styles.title}>Visit Details Form</Text>
            <TouchableOpacity onPress={resetAll}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.gpsCard}>
            <View style={styles.gpsHeader}>
              <Text style={styles.gpsTitle}>GPS Location Locked</Text>
              <TouchableOpacity disabled={gpsLoading} style={styles.refreshBtn} onPress={captureGps}>
                <Text style={styles.refreshText}>{gpsLoading ? "Locating..." : "Refresh GPS"}</Text>
              </TouchableOpacity>
            </View>
            {gpsPlaceName ? <Text style={styles.gpsPlace}>Detected Area: {gpsPlaceName}</Text> : null}
            {latitude !== null && longitude !== null ? (
              <Text style={styles.gpsCoords}>
                {latitude.toFixed(6)}, {longitude.toFixed(6)}
                {gpsAccuracy ? ` (±${Math.round(gpsAccuracy)}m)` : ""}
              </Text>
            ) : null}
          </View>

          <Text style={styles.label}>Campaign Area</Text>
          <View style={styles.chipRow}>
            {CAMPAIGN_AREAS.map((item) => {
              const active = area === item;
              return (
                <TouchableOpacity
                  key={item}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setArea(item)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{item}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>House / Street Address</Text>
          <TextInput
            placeholder="e.g., House 42, Block 4"
            placeholderTextColor="#94a3b8"
            style={styles.input}
            value={address}
            onChangeText={setAddress}
          />

          <View style={styles.row2}>
            <View style={styles.col}>
              <Text style={styles.label}>Customer Name</Text>
              <TextInput
                placeholder="e.g., Mrs. Khan"
                placeholderTextColor="#94a3b8"
                style={styles.input}
                value={customerName}
                onChangeText={setCustomerName}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>Phone</Text>
              <TextInput
                keyboardType="phone-pad"
                placeholder="0300-1234567"
                placeholderTextColor="#94a3b8"
                style={styles.input}
                value={customerPhone}
                onChangeText={setCustomerPhone}
              />
            </View>
          </View>

          <Text style={styles.label}>Visit Status (Required)</Text>
          <View style={styles.statusGrid}>
            {VISIT_STATUS_OPTIONS.map((opt) => {
              const selected = status === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.statusCard, selected && { borderColor: opt.color, backgroundColor: opt.bgColor }]}
                  onPress={() => handleSelectStatus(opt.value)}
                >
                  <Text style={[styles.statusTitle, selected && { color: opt.color }]}>{opt.label}</Text>
                  <Text style={styles.statusDesc}>{opt.description}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Pitch Delivered</Text>
          <View style={styles.packCard}>
            <View>
              <Text style={styles.packTitle}>Meezan Oil 500ml Pack</Text>
              <Text style={styles.packSub}>Quantity (0 to {MAX_PACKS_PER_VISIT} packs per visit)</Text>
            </View>
            <View style={styles.stepper}>
              <TouchableOpacity style={styles.stepBtn} onPress={() => setPacksSold((p) => Math.max(0, p - 1))}>
                <Text style={styles.stepBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.packCount}>{packsSold}</Text>
              <TouchableOpacity
                style={styles.stepBtn}
                onPress={() => setPacksSold((p) => Math.min(MAX_PACKS_PER_VISIT, p + 1))}
              >
                <Text style={styles.stepBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.label}>Customer Response / Notes</Text>
          <TextInput
            multiline
            numberOfLines={2}
            placeholder="Customer feedback, objections, or follow-up notes..."
            placeholderTextColor="#94a3b8"
            style={[styles.input, styles.textArea]}
            value={customerResponse}
            onChangeText={setCustomerResponse}
          />

          <TouchableOpacity
            disabled={submitting}
            style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
            onPress={handleSubmit}
          >
            {submitting ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.submitText}>Submit Visit</Text>}
          </TouchableOpacity>
        </ScrollView>
      )}

      <Modal visible={Boolean(submittedInfo)} transparent animationType="fade">
        <View style={styles.popupBackdrop}>
          <View style={styles.popupCard}>
            <View style={styles.popupIconCircle}>
              <Ionicons name="checkmark-circle" size={44} color="#047857" />
            </View>
            <Text style={styles.popupTitle}>Visit Submitted</Text>
            <Text style={styles.popupSub}>Visit {submittedInfo?.visitCode} has been recorded successfully.</Text>

            <View style={styles.popupSummary}>
              <View style={styles.popupRow}>
                <Text style={styles.popupLabel}>Status</Text>
                <Text style={styles.popupValue}>{submittedInfo?.statusLabel}</Text>
              </View>
              <View style={styles.popupRow}>
                <Text style={styles.popupLabel}>500ml Packs</Text>
                <Text style={styles.popupValue}>{submittedInfo?.packsSold ?? 0}</Text>
              </View>
              {submittedInfo && submittedInfo.durationSec > 0 ? (
                <View style={styles.popupRow}>
                  <Text style={styles.popupLabel}>Voice Recorded</Text>
                  <Text style={styles.popupValue}>{submittedInfo.durationSec}s</Text>
                </View>
              ) : null}
            </View>

            <TouchableOpacity
              style={styles.popupDoneBtn}
              onPress={() => {
                setSubmittedInfo(null);
                onVisitSubmitted();
              }}
            >
              <Text style={styles.popupDoneText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  stepCenter: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  heroCard: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 24,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#ecfdf5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 21,
    fontFamily: FONTS.bold,
    color: "#0f172a",
    textAlign: "center",
  },
  heroSub: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: "#64748b",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 20,
    lineHeight: 19,
  },
  primaryBtn: {
    width: "100%",
    backgroundColor: "#047857",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryBtnText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: FONTS.bold,
  },
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  recordingBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fef2f2",
    borderColor: "#fecaca",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
  },
  recordingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  recDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#dc2626",
  },
  recordingLabel: {
    fontSize: 13,
    fontFamily: FONTS.bold,
    color: "#991b1b",
  },
  recordingTimer: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: "#dc2626",
    fontVariant: ["tabular-nums"],
  },
  formHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 22,
    fontFamily: FONTS.bold,
    color: "#0f172a",
  },
  cancelText: {
    fontSize: 14,
    fontFamily: FONTS.semiBold,
    color: "#dc2626",
  },
  gpsCard: {
    backgroundColor: "#f0fdf4",
    borderColor: "#bbf7d0",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  gpsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  gpsTitle: {
    fontSize: 13,
    fontFamily: FONTS.bold,
    color: "#166534",
  },
  refreshBtn: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#86efac",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  refreshText: {
    fontSize: 12,
    fontFamily: FONTS.semiBold,
    color: "#15803d",
  },
  gpsPlace: {
    marginTop: 6,
    fontSize: 12,
    fontFamily: FONTS.bold,
    color: "#166534",
  },
  gpsCoords: {
    marginTop: 2,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
    color: "#15803d",
  },
  gpsError: {
    marginBottom: 10,
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: "#b91c1c",
    textAlign: "center",
  },
  label: {
    fontSize: 13,
    fontFamily: FONTS.semiBold,
    color: "#334155",
    marginBottom: 6,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  presetRow: {
    flexDirection: "row",
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#ffffff",
  },
  presetChip: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#ffffff",
    maxWidth: 240,
  },
  chipActive: {
    borderColor: "#047857",
    backgroundColor: "#047857",
  },
  chipText: {
    fontSize: 12,
    fontFamily: FONTS.medium,
    color: "#334155",
  },
  chipTextActive: {
    color: "#ffffff",
  },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: "#0f172a",
    backgroundColor: "#ffffff",
    marginBottom: 14,
  },
  textArea: {
    minHeight: 64,
    textAlignVertical: "top",
  },
  row2: {
    flexDirection: "row",
    gap: 10,
  },
  col: {
    flex: 1,
  },
  statusGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  statusCard: {
    width: "48%",
    borderWidth: 1.5,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#ffffff",
  },
  statusTitle: {
    fontSize: 14,
    fontFamily: FONTS.bold,
    color: "#0f172a",
    marginBottom: 2,
  },
  statusDesc: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: "#64748b",
  },
  packCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#ecfdf5",
    borderColor: "#6ee7b7",
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  packTitle: {
    fontSize: 14,
    fontFamily: FONTS.bold,
    color: "#065f46",
  },
  packSub: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: "#047857",
    marginTop: 2,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: "#047857",
    alignItems: "center",
    justifyContent: "center",
  },
  stepBtnText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: FONTS.bold,
    lineHeight: 18,
  },
  packCount: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: "#065f46",
    minWidth: 18,
    textAlign: "center",
  },
  submitBtn: {
    backgroundColor: "#047857",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 4,
  },
  submitText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: FONTS.bold,
  },
  popupBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  popupCard: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
  },
  popupIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#ecfdf5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  popupTitle: {
    fontSize: 20,
    fontFamily: FONTS.bold,
    color: "#0f172a",
  },
  popupSub: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: "#64748b",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 16,
  },
  popupSummary: {
    width: "100%",
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 12,
    gap: 8,
    marginBottom: 18,
  },
  popupRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  popupLabel: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: "#64748b",
  },
  popupValue: {
    fontSize: 13,
    fontFamily: FONTS.bold,
    color: "#0f172a",
  },
  popupDoneBtn: {
    width: "100%",
    backgroundColor: "#047857",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  popupDoneText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: FONTS.bold,
  },
});
