import { createClient } from "@gsoftware/client";
import { BrowserLogger } from "@gsoftware/client/internal";

import { $ontologyRid } from "./generatedNoCheck2/index.js";

// Browser hits the current origin; in dev that's Vite (proxies + token broker
// middleware), in prod that's Vercel (rewrites + serverless function at
// `/api/auth-token`). The OAuth client secret never reaches this bundle.
const origin = typeof window !== "undefined"
  ? window.location.origin
  : "http://localhost:5176";

const logger = new BrowserLogger({}, { level: "debug" });

interface BrokerTokenResponse {
  access_token: string;
  expires_in: number;
}

let cachedToken: { value: string; expiresAt: number } | null = null;
let inflightToken: Promise<string> | null = null;

async function fetchAccessTokenFromBroker(): Promise<string> {
  const response = await fetch(`${origin}/api/auth-token`, { method: "POST" });

  if (!response.ok) {
    const body = await response.text();

    throw new Error(
      `Token broker failed: ${response.status} ${response.statusText} :: ${body}`,
    );
  }

  const data = (await response.json()) as BrokerTokenResponse;

  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };

  return data.access_token;
}

export const auth = async (): Promise<string> => {
  if (cachedToken && Date.now() < cachedToken.expiresAt - 30_000) {
    return cachedToken.value;
  }

  if (!inflightToken) {
    inflightToken = fetchAccessTokenFromBroker()
      .finally(() => {
        inflightToken = null;
      });
  }

  return inflightToken;
};

export const $ = createClient(
  origin,
  $ontologyRid,
  auth,
  { logger },
);
