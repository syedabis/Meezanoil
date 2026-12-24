export interface WhatsAppVisitPayload {
  visitCode: string;
  agentName: string;
  agentEmail: string;
  statusLabel: string;
  packsSold: number;
  area: string;
  address: string;
  latitude: number;
  longitude: number;
  customerName?: string | null;
  customerPhone?: string | null;
  pitchDelivered: string;
}

export interface WhatsAppSendResult {
  status: "SENT" | "SKIPPED_NO_CONFIG" | "FAILED";
  messageId?: string;
  error?: string;
  previewText: string;
}

export function formatVisitWhatsAppText(payload: WhatsAppVisitPayload): string {
  const mapsUrl = `https://maps.google.com/?q=${payload.latitude},${payload.longitude}`;
  const lines = [
    `*Meezan Oil D2D Visit (${payload.visitCode})*`,
    `Rep: ${payload.agentName}`,
    `Status: ${payload.statusLabel}`,
    `500ml Packs Sold: ${payload.packsSold}`,
    `Area: ${payload.area}${payload.address ? ` - ${payload.address}` : ""}`,
  ];

  if (payload.customerName) {
    lines.push(`Customer: ${payload.customerName}`);
  }

  lines.push(`Pitch: ${payload.pitchDelivered}`);
  lines.push(`GPS: ${mapsUrl}`);

  return lines.join("\n");
}

/**
 * Sends a Meta WhatsApp Business Cloud API template message when a visit is logged.
 * Falls back cleanly to SKIPPED_NO_CONFIG if Meta credentials are not yet set in .env.local.
 */
export async function sendVisitWhatsAppTemplate(payload: WhatsAppVisitPayload): Promise<WhatsAppSendResult> {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME?.trim();
  const recipientNumber = process.env.WHATSAPP_RECIPIENT_NUMBER?.trim();
  const languageCode = process.env.WHATSAPP_TEMPLATE_LANG?.trim() || "en_US";

  const previewText = formatVisitWhatsAppText(payload);

  if (!accessToken || !phoneNumberId || !templateName || !recipientNumber) {
    return {
      status: "SKIPPED_NO_CONFIG",
      previewText,
    };
  }

  const contactName = payload.customerName?.trim() || payload.agentName;
  const contactNumber = payload.customerPhone?.trim() || recipientNumber;

  try {
    const response = await fetch(`https://graph.facebook.com/v25.0/${phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: recipientNumber,
        type: "template",
        template: {
          name: templateName,
          language: { code: languageCode },
          components: [
            {
              type: "body",
              parameters: [
                { type: "text", text: contactName },
                { type: "text", text: contactNumber },
              ],
            },
          ],
        },
      }),
    });

    const data = (await response.json()) as {
      messages?: Array<{ id: string }>;
      error?: { message?: string };
    };

    if (!response.ok) {
      return {
        status: "FAILED",
        error: data?.error?.message ?? `Meta API HTTP ${response.status}`,
        previewText,
      };
    }

    return {
      status: "SENT",
      messageId: data.messages?.[0]?.id,
      previewText,
    };
  } catch (err) {
    return {
      status: "FAILED",
      error: err instanceof Error ? err.message : "Unknown WhatsApp API error",
      previewText,
    };
  }
}
