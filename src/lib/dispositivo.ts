/**
 * Detecta si la página se está ejecutando dentro de un navegador embebido (In-App Browser) en iOS / iPadOS
 * como WhatsApp, Facebook, Instagram, Messenger, Telegram, etc.
 */
export function esNavegadorIntegradoIOS(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;

  const ua = navigator.userAgent || navigator.vendor || "";
  const esIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  if (!esIOS) return false;

  // Criterios de navegadores dentro de apps en iOS:
  // 1. Contienen identificadores conocidos de apps
  const identificadoresInApp = [
    "FBAN",
    "FBAV",
    "Instagram",
    "WhatsApp",
    "Line",
    "Twitter",
    "MicroMessenger",
    "Snapchat",
    "Telegram",
  ];
  const tieneInAppId = identificadoresInApp.some((id) => ua.includes(id));

  // 2. WKWebView en iOS a menudo incluye AppleWebKit pero no Safari, o tiene Mobile/* sin Safari
  const esWKWebView =
    /(iPhone|iPod|iPad).*AppleWebKit(?!.*Safari)/i.test(ua) ||
    (!/Safari/i.test(ua) && /AppleWebKit/i.test(ua));

  return tieneInAppId || esWKWebView;
}
