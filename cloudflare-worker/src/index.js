const API_VERSION = "2022-11-28";

function headers(token) {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": API_VERSION,
  };
}

async function runFallback(env, scheduledTime) {
  const date = new Date(scheduledTime).toISOString().slice(0, 10);
  const baseUrl = `https://api.github.com/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}`;
  const requestHeaders = headers(env.GITHUB_TOKEN);
  const dailyPath = `.daily/${date}.md`;
  const dailyResponse = await fetch(
    `${baseUrl}/contents/${dailyPath}?ref=${encodeURIComponent(env.GITHUB_REF)}`,
    { headers: requestHeaders },
  );

  if (dailyResponse.ok) {
    console.log(`Daily ${date} already exists; no fallback dispatch needed.`);
    return;
  }
  if (dailyResponse.status !== 404) {
    throw new Error(
      `Could not check daily file (${dailyResponse.status}): ${await dailyResponse.text()}`,
    );
  }

  const dispatchResponse = await fetch(
    `${baseUrl}/actions/workflows/${env.GITHUB_WORKFLOW_ID}/dispatches`,
    {
      method: "POST",
      headers: { ...requestHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({
        ref: env.GITHUB_REF,
        inputs: {
          team_member: "Equipo",
          yesterday: "Sin datos",
          today: "Planificación diaria",
          blockers: "Ninguno",
          external_trigger: "true",
        },
      }),
    },
  );

  if (dispatchResponse.status !== 204) {
    throw new Error(
      `Could not dispatch daily workflow (${dispatchResponse.status}): ${await dispatchResponse.text()}`,
    );
  }
  console.log(`Dispatched fallback daily workflow for ${date}.`);
}

export default {
  async scheduled(controller, env, context) {
    context.waitUntil(runFallback(env, controller.scheduledTime));
  },
};
