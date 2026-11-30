import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/booking";
import { forwardSubmission } from "@/lib/forward";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, code: "invalid_json" }, { status: 400 });
  }
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, code: "validation", fields: parsed.error.issues.map((i) => i.path.join(".")) },
      { status: 422 },
    );
  }
  const { company: _honeypot, consent: _consent, ...data } = parsed.data;
  const result = await forwardSubmission("contact", data);
  if (!result.ok) return NextResponse.json({ ok: false, code: result.code }, { status: result.status });
  return NextResponse.json({ ok: true });
}
