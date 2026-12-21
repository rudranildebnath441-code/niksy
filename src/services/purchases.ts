import { Platform } from 'react-native';

import type { Entitlement } from '../store/useApp';

/**
 * RevenueCat wrapper.
 *
 * Real purchases need EXPO_PUBLIC_RC_ANDROID_KEY (and EXPO_PUBLIC_RC_IOS_KEY later),
 * the two products from SPEC Part 2, and an entitlement called "pro".
 *
 * Without a key, a *preview* mode unlocks the app locally so it can be tested.
 * Preview mode only exists in development builds or when
 * EXPO_PUBLIC_PREVIEW_PURCHASES=1; a release build without a key never unlocks.
 */

export const ENTITLEMENT_ID = 'pro';

const API_KEY =
  Platform.OS === 'android'
    ? process.env.EXPO_PUBLIC_RC_ANDROID_KEY
    : Platform.OS === 'ios'
      ? process.env.EXPO_PUBLIC_RC_IOS_KEY
      : undefined;

export const previewAllowed = __DEV__ || process.env.EXPO_PUBLIC_PREVIEW_PURCHASES === '1';
export const storeEnabled = Boolean(API_KEY) && Platform.OS !== 'web';

export type PlanId = 'yearly' | 'monthly';

export type PlanOffer = {
  id: PlanId;
  priceString: string;
  perMonthString: string;
  trialDays: number;
};

/** Fallback prices (USD) shown when the store can't be reached or in preview. */
export const FALLBACK_OFFERS: Record<PlanId, PlanOffer> = {
  yearly: { id: 'yearly', priceString: '$29.99', perMonthString: '$2.50', trialDays: 3 },
  monthly: { id: 'monthly', priceString: '$7.99', perMonthString: '$7.99', trialDays: 0 },
};

type RC = typeof import('react-native-purchases').default;
type RCPackage = import('react-native-purchases').PurchasesPackage;

let rc: RC | null = null;
let packages: Partial<Record<PlanId, RCPackage>> = {};

function entitlementFrom(info: import('react-native-purchases').CustomerInfo): Entitlement {
  const e = info.entitlements.active[ENTITLEMENT_ID];
  if (!e) return { active: false, source: 'store', plan: null };
  const plan: PlanId = /month/i.test(e.productIdentifier) ? 'monthly' : 'yearly';
  return { active: true, source: 'store', plan };
}

export async function initPurchases(onChange: (e: Entitlement) => void): Promise<void> {
  if (!storeEnabled || rc) return;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  rc = require('react-native-purchases').default as RC;
  rc.configure({ apiKey: API_KEY! });
  rc.addCustomerInfoUpdateListener((info) => onChange(entitlementFrom(info)));
  try {
    onChange(entitlementFrom(await rc.getCustomerInfo()));
  } catch {
    // Offline: keep the last known entitlement.
  }
}

export async function loadOffers(): Promise<Record<PlanId, PlanOffer>> {
  if (!rc) return FALLBACK_OFFERS;
  try {
    const offerings = await rc.getOfferings();
    const current = offerings.current;
    if (!current) return FALLBACK_OFFERS;
    const yearly = current.annual ?? undefined;
    const monthly = current.monthly ?? undefined;
    packages = { yearly, monthly };
    const offers = { ...FALLBACK_OFFERS };
    if (yearly) {
      offers.yearly = {
        id: 'yearly',
        priceString: yearly.product.priceString,
        perMonthString: yearly.product.pricePerMonthString ?? FALLBACK_OFFERS.yearly.perMonthString,
        trialDays: yearly.product.introPrice?.price === 0 ? yearly.product.introPrice.periodNumberOfUnits : 3,
      };
    }
    if (monthly) {
      offers.monthly = {
        id: 'monthly',
        priceString: monthly.product.priceString,
        perMonthString: monthly.product.priceString,
        trialDays: 0,
      };
    }
    return offers;
  } catch {
    return FALLBACK_OFFERS;
  }
}

export type PurchaseResult =
  | { ok: true; entitlement: Entitlement }
  | { ok: false; cancelled: boolean; message?: string };

export async function purchase(plan: PlanId): Promise<PurchaseResult> {
  if (rc) {
    const pkg = packages[plan];
    if (!pkg) return { ok: false, cancelled: false, message: 'This plan is not available right now.' };
    try {
      const { customerInfo } = await rc.purchasePackage(pkg);
      const e = entitlementFrom(customerInfo);
      return e.active ? { ok: true, entitlement: e } : { ok: false, cancelled: false };
    } catch (err: unknown) {
      const cancelled = Boolean((err as { userCancelled?: boolean })?.userCancelled);
      return { ok: false, cancelled, message: cancelled ? undefined : 'The purchase did not go through.' };
    }
  }
  if (previewAllowed) {
    return { ok: true, entitlement: { active: true, source: 'preview', plan } };
  }
  return { ok: false, cancelled: false, message: 'Purchases are not available in this build.' };
}

export async function restore(): Promise<PurchaseResult> {
  if (!rc) return { ok: false, cancelled: false, message: 'Nothing to restore on this device.' };
  try {
    const e = entitlementFrom(await rc.restorePurchases());
    return e.active ? { ok: true, entitlement: e } : { ok: false, cancelled: false, message: 'No active subscription found.' };
  } catch {
    return { ok: false, cancelled: false, message: 'Could not reach the store. Try again.' };
  }
}

export async function manageSubscription(): Promise<boolean> {
  if (!rc) return false;
  try {
    await rc.showManageSubscriptions();
    return true;
  } catch {
    return false;
  }
}
