export const ADS_TRACKING_LP_PATHS = new Set([
  '/lp/arenda-boksa-almaty',
  '/lp/kamera-hraneniya-almaty',
]);

export const ADS_DISPLAY_PHONE = '+7 (778) 391 1425';
export const ADS_TEL_HREF = 'tel:+77783911425';

export function isAdsTrackingLp(pathname) {
  if (!pathname) return false;
  const normalized = pathname.replace(/\/$/, '') || '/';
  return ADS_TRACKING_LP_PATHS.has(normalized);
}
