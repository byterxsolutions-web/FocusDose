// Subscription service using react-native-iap
// This is a skeleton — real IAP integration requires Play Store setup

const PRODUCT_ID = 'com.focusdose.monthly';

export async function initIAP(): Promise<void> {
  try {
    const RNIap = require('react-native-iap');
    await RNIap.initConnection();
    await RNIap.getSubscriptions({skus: [PRODUCT_ID]});
  } catch (e) {
    console.warn('[FocusDose] IAP init failed (expected in dev):', e);
  }
}

export async function purchaseSubscription(): Promise<boolean> {
  try {
    const RNIap = require('react-native-iap');
    await RNIap.requestSubscription({sku: PRODUCT_ID});
    return true;
  } catch (e) {
    console.warn('[FocusDose] Purchase failed:', e);
    return false;
  }
}

export async function restorePurchases(): Promise<boolean> {
  try {
    const RNIap = require('react-native-iap');
    const purchases = await RNIap.getAvailablePurchases();
    return purchases.some(
      (p: any) => p.productId === PRODUCT_ID,
    );
  } catch (e) {
    console.warn('[FocusDose] Restore failed:', e);
    return false;
  }
}

export function endIAPConnection(): void {
  try {
    const RNIap = require('react-native-iap');
    RNIap.endConnection();
  } catch (e) {
    // Ignore
  }
}
