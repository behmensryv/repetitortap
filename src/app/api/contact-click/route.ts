import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const clickSchema = z.object({
  tutorId: z.string().uuid(),
  channel: z.enum(["whatsapp", "phone"]),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = clickSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ ok: true });
    }

    await supabase.rpc("record_contact_click", {
      p_tutor_id: parsed.data.tutorId,
      p_channel: parsed.data.channel,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
