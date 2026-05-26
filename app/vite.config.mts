import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";

const DEFAULT_SCOPES = "api:use-ontologies-read";

// Dev-time analogue of api/auth-token.ts (the Vercel function). foundryClient.ts
// posts to /api/auth-token to fetch access tokens; in production Vercel auto-
// mounts the function at that path, locally we register a Vite middleware on
// the same path. The OAuth secret stays in process.env (read here as Node),
// never reaching the browser bundle.
function localTokenBroker(env: Record<string, string>): Plugin {
  return {
    name: "metacto-local-token-broker",
    configureServer(server) {
      server.middlewares.use("/api/auth-token", async (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.setHeader("Allow", "POST");
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "method_not_allowed" }));
          return;
        }

        const gatewayUrl = env.GSOFTWARE_STACK_URL ?? env.VITE_FOUNDRY_URL;
        const clientId = env.GSOFTWARE_OSDK_CLIENT_ID;
        const clientSecret = env.GSOFTWARE_OSDK_CLIENT_SECRET;
        const scope = env.GSOFTWARE_OAUTH_SCOPES ?? DEFAULT_SCOPES;

        if (!gatewayUrl || !clientId || !clientSecret) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({
            error: "broker_not_configured",
            missing: {
              GSOFTWARE_STACK_URL: !gatewayUrl,
              GSOFTWARE_OSDK_CLIENT_ID: !clientId,
              GSOFTWARE_OSDK_CLIENT_SECRET: !clientSecret,
            },
          }));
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

            res.statusCode = 502;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({
              error: "upstream_token_failed",
              upstream_status: upstream.status,
              upstream_body: body,
            }));
            return;
          }

          const data = await upstream.json();

          res.statusCode = 200;
          res.setHeader("Cache-Control", "no-store");
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({
            access_token: data.access_token,
            expires_in: data.expires_in,
            token_type: data.token_type,
          }));
        } catch (error) {
          res.statusCode = 502;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({
            error: "broker_failed",
            message: error instanceof Error ? error.message : String(error),
          }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const gatewayUrl = env.GSOFTWARE_STACK_URL ?? env.VITE_FOUNDRY_URL;

  return {
    plugins: [react(), localTokenBroker(env)],
    server: {
      port: 5176,
      proxy: {
        "/api/v2/ontologySubscriptions": {
          ws: true,
          target: gatewayUrl,
          changeOrigin: true,
        },
        "/multipass": gatewayUrl,
        "/api/v1": gatewayUrl,
        "/api/v2": gatewayUrl,
        "/api/automation": gatewayUrl,
        "/api/embedded": gatewayUrl,
        "/api/platform": gatewayUrl,
        "/graphql": gatewayUrl,
        "/ontology-metadata": gatewayUrl,
        "/object-set-service": gatewayUrl,
        "/object-set-watcher": gatewayUrl,
      },
    },
    build: {
      outDir: "build/site/",
    },
  };
});
