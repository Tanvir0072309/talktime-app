import { prisma } from '../configs/database';

export interface WhatsAppConnectionStatus {
  connected: boolean;
  mode: string;
  code?: string;
  reason?: string;
}

/**
 * Verifies whether outbound WhatsApp delivery is connected/configured for a store
 * when running outside SIMULATED transport mode.
 */
export async function checkWhatsAppConnectionForStore(
  storeId: number
): Promise<WhatsAppConnectionStatus> {
  const mode = (process.env.WHATSAPP_TRANSPORT_MODE || 'SIMULATED').toUpperCase();
  if (mode === 'SIMULATED') {
    return { connected: true, mode };
  }

  const hasGupshupEnv = Boolean(
    process.env.GUPSHUP_API_KEY?.trim() && process.env.GUPSHUP_SOURCE_NUMBER?.trim()
  );

  const store = await prisma.store.findUnique({
    where: { id: storeId },
    select: {
      id: true,
      name: true,
      whatsappPhoneNumberId: true,
      whatsappBusinessAccId: true,
      whatsappAccessToken: true,
    },
  });

  if (!store) {
    return {
      connected: false,
      mode,
      code: 'NOT_FOUND',
      reason: 'Store not found while checking WhatsApp connection.',
    };
  }

  const hasStoreMeta = Boolean(
    store.whatsappPhoneNumberId?.trim() &&
      store.whatsappBusinessAccId?.trim() &&
      store.whatsappAccessToken?.trim()
  );

  if (!hasStoreMeta && !hasGupshupEnv) {
    return {
      connected: false,
      mode,
      code: 'WHATSAPP_NOT_CONNECTED',
      reason: `WhatsApp is not connected for ${store.name}. Please configure WhatsApp credentials first.`,
    };
  }

  return { connected: true, mode };
}
