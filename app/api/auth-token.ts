import type { VercelRequest, VercelResponse } from "@vercel/node";

// Vercel serverless function: client_credentials token broker.
//
// The browser hits POST /api/auth-token (same origin); this function holds
// the OAuth client secret server-side and forwards a client_credentials
// request to the gateway. The browser never sees the secret.
//
// Required Vercel env vars (Production + Preview scopes):
//   GSOFTWARE_STACK_URL          gateway base URL, e.g. https://gateway.example.com
//   GSOFTWARE_OSDK_CLIENT_ID     OAuth confidential client_id
//   GSOFTWARE_OSDK_CLIENT_SECRET OAuth confidential client_secret
//   GSOFTWARE_OAUTH_SCOPES       (optional) space-separated scopes; defaults below
const DEFAULT_SCOPES = "api:use-ontologies-read";

interface UpstreamTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope?: string;
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "method_not_allowed" });
    return;
  }

  const gatewayUrl = process.env.GSOFTWARE_STACK_URL;
  const clientId = process.env.GSOFTWARE_OSDK_CLIENT_ID;
  const clientSecret = process.env.GSOFTWARE_OSDK_CLIENT_SECRET;
  const scope = process.env.GSOFTWARE_OAUTH_SCOPES ?? DEFAULT_SCOPES;

  if (!gatewayUrl || !clientId || !clientSecret) {
    res.status(500).json({
      error: "broker_not_configured",
      missing: {
        GSOFTWARE_STACK_URL: !gatewayUrl,
        GSOFTWARE_OSDK_CLIENT_ID: !clientId,
        GSOFTWARE_OSDK_CLIENT_SECRET: !clientSecret,
      },
    });
    return;
  }

  try {
    const upstream = await fetch(
      `${gatewayUrl.replace(/\/$/, "")}/multipass/api/oauth2/token`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "client_credentials",
          client_id: clientId,
          client_secret: clientSecret,
          scope,
        }),
      },
    );

    if (!upstream.ok) {
      const body = await upstream.text();

      res.status(502).json({
        error: "upstream_token_failed",
        upstream_status: upstream.status,
        upstream_body: body,
      });
      return;
    }

    const data = (await upstream.json()) as UpstreamTokenResponse;

    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({
      access_token: data.access_token,
      expires_in: data.expires_in,
      token_type: data.token_type,
    });
  } catch (error) {
    res.status(502).json({
      error: "broker_failed",
      message: error instanceof Error ? error.message : String(error),
    });
  }
}
