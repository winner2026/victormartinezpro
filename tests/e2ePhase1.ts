import assert from "node:assert/strict";

const BASE_URL = "http://localhost:3000";

async function runE2E() {
  console.log("=== E2E FASE 1: IDENTIDAD CANÓNICA Y AISLAMIENTO HTTP ===");

  // 1. Sin cookie -> 401 en todos los endpoints protegidos
  for (const [method, path, body] of [
    ["GET", "/api/sessions/latest", undefined],
    ["GET", "/api/my-sessions", undefined],
    ["GET", "/api/coaching/dashboard", undefined],
    [
      "POST",
      "/api/session-comparison",
      JSON.stringify({ currentMetrics: { wordsPerMinute: 130 }, currentScore: 75 }),
    ],
    ["POST", "/api/analysis", undefined],
  ] as const) {
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body,
    });
    assert.equal(res.status, 401, `${method} ${path} sin cookie debe devolver 401 (recibido ${res.status})`);
    console.log(`PASS: ${method} ${path} sin cookie -> 401`);
  }

  // 2. Cookie manipulada -> 401
  const tamperedCookie = "onboarding_uid=fake-user-id.0000000000000000000000000000000000000000000000000000000000000000";
  const resTampered = await fetch(`${BASE_URL}/api/sessions/latest`, {
    headers: { Cookie: tamperedCookie },
  });
  assert.equal(resTampered.status, 401, `Cookie manipulada debe devolver 401 (recibido ${resTampered.status})`);
  console.log("PASS: Cookie onboarding_uid manipulada -> 401");

  // 3. Invitado completa onboarding -> recibe cookie HttpOnly onboarding_uid
  const onboardingRes = await fetch(`${BASE_URL}/api/onboarding`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "E2E Test Líder",
      email: "e2e.fase1@example.com",
      answers: {
        objective: "liderazgo",
        profession: "direccion",
        cost: "freno_laboral",
        fearSymptom: "aceleracion",
        speakingPace: "pausas_incomodas",
        fillerWords: "quiero_pulir",
        highStakesScenario: "juntas_directivas",
        impromptuAbility: "correcto_sin_brillo",
        vocalTone: "aspiracion_grave",
        audienceSize: "mediano_10_50",
        urgency: "alta_trimestre",
        archetypeVector: "lider_magnetico",
      },
    }),
  });

  assert.equal(onboardingRes.status, 200, `POST /api/onboarding debe devolver 200 (recibido ${onboardingRes.status})`);
  const onboardingJson = await onboardingRes.json();
  assert.equal(onboardingJson.success, true);
  assert.ok(onboardingJson.userId, "Debe devolver userId");

  const setCookieHeader = onboardingRes.headers.get("set-cookie") || "";
  const match = setCookieHeader.match(/onboarding_uid=([^;]+)/);
  assert.ok(match && match[1], "POST /api/onboarding debe emitir cookie onboarding_uid");
  const validCookie = `onboarding_uid=${match[1]}`;
  console.log(`PASS: POST /api/onboarding -> 200 (userId=${onboardingJson.userId}, cookie emitida)`);

  // 4. Con cookie válida, los endpoints de lectura responden 200 con el mismo userId
  const latestRes = await fetch(`${BASE_URL}/api/sessions/latest`, {
    headers: { Cookie: validCookie },
  });
  assert.equal(latestRes.status, 200);
  const latestJson = await latestRes.json();
  assert.equal(latestJson.userId, onboardingJson.userId);
  console.log("PASS: GET /api/sessions/latest con cookie válida -> 200 (userId coincidente)");

  const mySessionsRes = await fetch(`${BASE_URL}/api/my-sessions`, {
    headers: { Cookie: validCookie },
  });
  assert.equal(mySessionsRes.status, 200);
  const mySessionsJson = await mySessionsRes.json();
  assert.equal(mySessionsJson.data.userId, onboardingJson.userId);
  console.log("PASS: GET /api/my-sessions con cookie válida -> 200 (userId coincidente)");

  const dashboardRes = await fetch(`${BASE_URL}/api/coaching/dashboard`, {
    headers: { Cookie: validCookie },
  });
  assert.equal(dashboardRes.status, 200);
  const dashboardJson = await dashboardRes.json();
  assert.equal(dashboardJson.userId, onboardingJson.userId);
  console.log("PASS: GET /api/coaching/dashboard con cookie válida -> 200 (userId coincidente)");

  // 5. Aislamiento: intentar consultar o comparar otro userId -> 403
  const forbiddenMySessions = await fetch(
    `${BASE_URL}/api/my-sessions?userId=otro-usuario-ajeno`,
    { headers: { Cookie: validCookie } }
  );
  assert.equal(forbiddenMySessions.status, 403);
  console.log("PASS: GET /api/my-sessions?userId=otro-usuario-ajeno -> 403");

  const forbiddenDashboard = await fetch(
    `${BASE_URL}/api/coaching/dashboard?userId=otro-usuario-ajeno`,
    { headers: { Cookie: validCookie } }
  );
  assert.equal(forbiddenDashboard.status, 403);
  console.log("PASS: GET /api/coaching/dashboard?userId=otro-usuario-ajeno -> 403");

  const forbiddenComparison = await fetch(`${BASE_URL}/api/session-comparison`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: validCookie,
    },
    body: JSON.stringify({
      userId: "otro-usuario-ajeno",
      currentMetrics: { wordsPerMinute: 130 },
      currentScore: 80,
    }),
  });
  assert.equal(forbiddenComparison.status, 403);
  console.log("PASS: POST /api/session-comparison con userId ajeno -> 403");

  // 6. Páginas /history y /results cargan con HTTP 200
  const historyRes = await fetch(`${BASE_URL}/history`, {
    headers: { Cookie: validCookie },
  });
  assert.equal(historyRes.status, 200);
  console.log("PASS: GET /history -> 200");

  const resultsRes = await fetch(`${BASE_URL}/results`, {
    headers: { Cookie: validCookie },
  });
  assert.equal(resultsRes.status, 200);
  console.log("PASS: GET /results -> 200");

  console.log("\nResumen E2E: TODAS las verificaciones HTTP pasaron correctamente.");
}

runE2E().catch((err) => {
  console.error("E2E FAILED:", err);
  process.exit(1);
});
