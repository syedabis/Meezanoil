import * as Linking from "expo-linking";

import { API_BASE_URL, type VisitStatusType } from "../constants/campaign";
import type { RepSummary, UserSession, VisitRecord } from "../types/visit";

export async function loginAgent(email: string, password: string): Promise<{ token: string; user: UserSession }> {
  const res = await fetch(`${API_BASE_URL}/api/mobile/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Login failed");
  }
  return data;
}

export async function fetchMySummary(token: string): Promise<RepSummary> {
  const res = await fetch(`${API_BASE_URL}/api/dashboard/summary?mine=true&period=today`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Failed to load summary");
  }
  return data;
}

export async function fetchMyVisits(token: string): Promise<VisitRecord[]> {
  const res = await fetch(`${API_BASE_URL}/api/visits?mine=true&limit=100`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Failed to load visits");
  }
  return data.visits ?? [];
}

export interface SubmitVisitPayload {
  area: string;
  address: string;
  customerName?: string;
  customerPhone?: string;
  status: VisitStatusType;
  packsSold: number;
  pitchDelivered: string;
  customerResponse: string;
  latitude: number;
  longitude: number;
  gpsAccuracy?: number | null;
  audioUrl?: string | null;
  audioDurationSec?: number | null;
}

export async function uploadVisitAudio(token: string, fileUri: string): Promise<string> {
  const formData = new FormData();
  formData.append("file", {
    uri: fileUri,
    name: `visit-${Date.now()}.m4a`,
    type: "audio/m4a",
  } as unknown as Blob);

  const res = await fetch(`${API_BASE_URL}/api/visits/upload-audio`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await res.json();
  if (!res.ok || !data?.audioUrl) {
    throw new Error(data?.error || "Failed to upload voice recording");
  }
  return data.audioUrl as string;
}

export async function submitVisit(
  token: string,
  payload: SubmitVisitPayload,
): Promise<{
  visit: VisitRecord;
  whatsapp: { status: string; previewText: string; error?: string };
}> {
  const res = await fetch(`${API_BASE_URL}/api/visits`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Failed to submit visit");
  }
  return data;
}

export async function openWhatsAppWithText(text: string): Promise<void> {
  const encoded = encodeURIComponent(text);
  const url = `https://wa.me/?text=${encoded}`;
  const supported = await Linking.canOpenURL(url);
  if (supported) {
    await Linking.openURL(url);
  }
}
