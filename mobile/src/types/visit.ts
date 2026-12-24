import type { VisitStatusType } from "../constants/campaign";

export interface UserSession {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  role: string;
}

export interface VisitRecord {
  id: string;
  visitCode: string;
  agentId: string;
  agentName: string;
  agentEmail: string;
  area: string;
  address: string;
  customerName: string | null;
  customerPhone: string | null;
  status: VisitStatusType;
  packsSold: number;
  pitchDelivered: string;
  customerResponse: string;
  latitude: number;
  longitude: number;
  gpsAccuracy: number | null;
  whatsappStatus: "SENT" | "SKIPPED_NO_CONFIG" | "FAILED";
  createdAt: string;
}

export interface RepSummary {
  dbConfigured: boolean;
  totalVisits: number;
  productiveCount: number;
  nonProductiveCount: number;
  doorNotOpenedCount: number;
  otherUserCount: number;
  totalPacksSold: number;
  totalLiters: number;
  totalRevenuePkr: number;
  conversionRate: number;
}
