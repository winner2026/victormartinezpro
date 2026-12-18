import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import middleware from "../middleware";
import { ENABLED_PRICING_TIERS, PRICING_TIERS } from "../src/config/pricingTiers";

async function main() {
  // 1. Commercial scope: only Starter monthly is enabled
  assert.equal(ENABLED_PRICING_TIERS.length, 1);
  assert.equal(ENABLED_PRICING_TIERS[0].name, "Starter");
  assert.equal(PRICING_TIERS.find((t) => t.name === "Pro")?.enabled, false);
  assert.equal(PRICING_TIERS.find((t) => t.name === "Advanced")?.enabled, false);
  console.log("1) Commercial scope restricted to Starter monthly: OK");

  // 2. Middleware route allowlist/denylist for app.victormartinezpro.com
  const makeReq = (pathname: string) =>
    new NextRequest(`https://app.victormartinezpro.com${pathname}`, {
      headers: { host: "app.victormartinezpro.com" },
    });

  for (const allowedPage of [
    "/pricing",
    "/welcome",
    "/vocalgym",
    "/cuenta",
    "/gym",
    "/practice/key-phrase",
  ]) {
    const res = middleware(makeReq(allowedPage));
    assert.notEqual(res.headers.get("x-middleware-rewrite"), "https://app.victormartinezpro.com/_not-found");
    assert.equal(res.status, 200);
  }
  for (const allowedApi of [
    "/api/paddle/portal-session",
    "/api/paddle/checkout-intent",
    "/api/paddle/subscription-status",
    "/api/webhooks/paddle",
  ]) {
    const res = middleware(makeReq(allowedApi));
    assert.equal(res.status, 200);
  }

  // Disallowed /api/paddle/* and unknown pages must be blocked
  const blockedPaddleApi = middleware(makeReq("/api/paddle/arbitrary-endpoint"));
  assert.equal(blockedPaddleApi.status, 404);
  const blockedPage = middleware(makeReq("/pro-secret-page"));
  assert.equal(
    blockedPage.headers.get("x-middleware-rewrite"),
    "https://app.victormartinezpro.com/_not-found"
  );
  console.log("2) Middleware allowlist/denylist verified: OK");

  // 3. CSP includes https://cdn.paddle.com without broad wildcards
  const nextConfigText = fs.readFileSync(path.resolve("next.config.mjs"), "utf8");
  assert.ok(nextConfigText.includes("https://cdn.paddle.com"));
  assert.ok(!nextConfigText.includes("*.paddle.com"));
  console.log("3) CSP includes https://cdn.paddle.com without *.paddle.com wildcard: OK");
}

main().catch((err) => {
  console.error("ETAPA C TEST FAILED:", err);
  process.exit(1);
});
