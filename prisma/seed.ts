import { PrismaClient, VisitStatus, WhatsAppStatus } from "@prisma/client";

const prisma = new PrismaClient();

const SEED_VISITS = [
  {
    visitCode: "#MZ-9001",
    agentId: "AGT-01",
    agentName: "Bilal Khan",
    agentEmail: "bilal@meezanoil.com",
    area: "Gulshan-e-Iqbal",
    address: "House 42, Block 4, Gulshan-e-Iqbal",
    customerName: "Mrs. Shaista Khan",
    customerPhone: "0300-1234567",
    status: VisitStatus.PRODUCTIVE,
    packsSold: 4,
    pitchDelivered: "Zero frying odor + trans-fat free 500ml trial pack",
    customerResponse: "Liked the 500ml pack size and promo price; bought 4 packs.",
    latitude: 24.920742,
    longitude: 67.088215,
    gpsAccuracy: 8.5,
    whatsappStatus: WhatsAppStatus.SENT,
  },
  {
    visitCode: "#MZ-9002",
    agentId: "AGT-15",
    agentName: "Zeeshan Ali",
    agentEmail: "zeeshan@meezanoil.com",
    area: "DHA & Clifton",
    address: "Bungalow 18-B, Khayaban-e-Shamsheer, Phase 5",
    customerName: "Dr. Arshad Malik",
    customerPhone: "0321-7654321",
    status: VisitStatus.PRODUCTIVE,
    packsSold: 6,
    pitchDelivered: "Heart-health & vitamin A/D fortified 500ml pack",
    customerResponse: "Took max 6 packs for monthly kitchen trial.",
    latitude: 24.793711,
    longitude: 67.064532,
    gpsAccuracy: 6.2,
    whatsappStatus: WhatsAppStatus.SENT,
  },
  {
    visitCode: "#MZ-9003",
    agentId: "AGT-08",
    agentName: "Hamza Tariq",
    agentEmail: "hamza@meezanoil.com",
    area: "Gulistan-e-Johar",
    address: "Flat 2B, Block 12, Gulistan-e-Johar",
    customerName: "Mohammad Usman",
    customerPhone: null,
    status: VisitStatus.NON_PRODUCTIVE,
    packsSold: 0,
    pitchDelivered: "500ml trial pack demo & price comparison",
    customerResponse: "Pantry already stocked for this month; asked to revisit next week.",
    latitude: 24.918021,
    longitude: 67.129445,
    gpsAccuracy: 11.0,
    whatsappStatus: WhatsAppStatus.SENT,
  },
  {
    visitCode: "#MZ-9004",
    agentId: "AGT-22",
    agentName: "Kashif Raza",
    agentEmail: "kashif@meezanoil.com",
    area: "North Nazimabad",
    address: "House H-19, Block B, North Nazimabad",
    customerName: null,
    customerPhone: null,
    status: VisitStatus.DOOR_NOT_OPENED,
    packsSold: 0,
    pitchDelivered: "Door knock attempted — no response",
    customerResponse: "No one answered the door.",
    latitude: 24.938814,
    longitude: 67.043198,
    gpsAccuracy: 9.4,
    whatsappStatus: WhatsAppStatus.SKIPPED_NO_CONFIG,
  },
  {
    visitCode: "#MZ-9005",
    agentId: "AGT-19",
    agentName: "Shoaib Akhtar",
    agentEmail: "shoaib@meezanoil.com",
    area: "F.B. Area",
    address: "House 14, Block 14, Federal B Area",
    customerName: "Domestic Staff",
    customerPhone: null,
    status: VisitStatus.OTHER_USER,
    packsSold: 0,
    pitchDelivered: "Briefed household helper; decision maker away",
    customerResponse: "Homeowner not present; staff cannot approve purchase.",
    latitude: 24.932455,
    longitude: 67.068912,
    gpsAccuracy: 7.8,
    whatsappStatus: WhatsAppStatus.SKIPPED_NO_CONFIG,
  },
  {
    visitCode: "#MZ-9006",
    agentId: "AGT-44",
    agentName: "Owais Siddiqui",
    agentEmail: "owais@meezanoil.com",
    area: "PECHS & Saddar",
    address: "Apartment 5A, Block 6, PECHS",
    customerName: "Mrs. Sadia Kamran",
    customerPhone: "0333-9876543",
    status: VisitStatus.PRODUCTIVE,
    packsSold: 3,
    pitchDelivered: "Convenient 500ml pack & direct doorstep delivery",
    customerResponse: "Bought 3 packs to test quality.",
    latitude: 24.867321,
    longitude: 67.062144,
    gpsAccuracy: 5.5,
    whatsappStatus: WhatsAppStatus.SENT,
  },
];

async function main() {
  for (const visit of SEED_VISITS) {
    await prisma.visit.upsert({
      where: { visitCode: visit.visitCode },
      update: {},
      create: visit,
    });
  }
  console.log(`Seeded ${SEED_VISITS.length} D2D visits.`);
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
