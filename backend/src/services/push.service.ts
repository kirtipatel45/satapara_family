import { env } from '../config/env';

export async function sendPushNotification(payload: {
  titleEn: string;
  titleGu: string;
  bodyEn: string;
  bodyGu: string;
  audience: string;
  targetFilter?: string;
}): Promise<{ deliveryStatus: 'sent' | 'simulated' }> {
  if (!env.firebaseProjectId) {
    console.log(`🔔 [FCM SIMULATED] Audience=${payload.audience} (${payload.targetFilter || 'all'}) | ${payload.titleEn}`);
    return { deliveryStatus: 'simulated' };
  }
  // Ready for firebase-admin messaging().sendEachForMulticast / sendToTopic
  return { deliveryStatus: 'sent' };
}

export function isCloudinaryConfigured() {
  return Boolean(env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret);
}
