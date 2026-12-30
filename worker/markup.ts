// Keep the same opt-in analytics gate on all server-rendered public pages.
export const analyticsConsent = `<template id="analytics-google-tag"><script async src="https://www.googletagmanager.com/gtag/js?id=G-BB7JYGRN51"></script></template>
  <script defer src="/clarity-consent.js?v=20261230i18n" data-ga4="G-BB7JYGRN51" data-clarity="https://www.clarity.ms/tag/zzonicp3mh"></script>`;

export function escapeHtml(raw: unknown): string {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function safeJsonLd(obj: unknown): string {
  return JSON.stringify(obj).replace(/<\//g, "<\\/");
}
