import type { BrowserContext } from '@playwright/test';

/**
 * Third-party analytics / ads / session-replay scripts. They don't affect the features
 * under test but slow pages down and add flakiness, so UI tests block them by default.
 */
const THIRD_PARTY_PATTERNS: readonly RegExp[] = [
  /googletagmanager\.com/,
  /google-analytics\.com/,
  /doubleclick\.net/,
  /googleadservices\.com/,
  /facebook\.(net|com)/,
  /hotjar\.com/,
  /clarity\.ms/,
  /bat\.bing\.com/,
  /tiktok\.com/,
  /pinterest\.com/,
  /snapchat\.com/,
  /criteo\.(com|net)/,
  /decibelinsight\.net/,
  /quantummetric\.com/,
];

export async function blockThirdPartyScripts(context: BrowserContext): Promise<void> {
  await context.route(
    (url) => THIRD_PARTY_PATTERNS.some((pattern) => pattern.test(url.hostname)),
    (route) => route.abort(),
  );
}
