import "server-only";

export type ForwardResult = { ok: true } | { ok: false; status: 502 | 503; code: "not_configured" | "upstream_error" };

/**
 * Transmet une demande validée au webhook configuré (Make, Zapier, n8n,
 * Formspree, API interne…). Aucune demande n'est simulée : sans webhook,
 * l'API répond 503 et le site propose les canaux directs.
 */
export async function forwardSubmission(type: "reservation" | "contact", data: Record<string, unknown>): Promise<ForwardResult> {
  const url = process.env.FORMS_WEBHOOK_URL;
  if (!url) return { ok: false, status: 503, code: "not_configured" };

  const token = process.env.FORMS_WEBHOOK_TOKEN;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ type, source: "rentcar-marrakech-website", submittedAt: new Date().toISOString(), data }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    return res.ok ? { ok: true } : { ok: false, status: 502, code: "upstream_error" };
  } catch {
    return { ok: false, status: 502, code: "upstream_error" };
  }
}
