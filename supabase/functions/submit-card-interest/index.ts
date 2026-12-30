import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { notifyOwner } from "npm:@lovable.dev/email-js@0.12.0";
import { z } from "npm:zod@3";

const schema = z.object({
  name: z.string().trim().min(1).max(40),
  email: z.string().trim().email().max(255).transform((value) => value.toLowerCase()),
  trap: z.string().max(200).optional().default(""),
});

Deno.serve(async (request) => {
  const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  // Public, insert-only lead form: no private data is returned to callers.
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return reply({ error: "Please check your name and email." }, 400);
    const { name, email, trap } = parsed.data;
    const id = crypto.randomUUID();
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { error } = await admin.from("card_interest").insert({ id, name, email });
    if (error) return reply({ error: "Could not save interest." }, 500);
    if (!trap) {
      const result = await notifyOwner({
        subject: "New personalised card interest",
        text: `Name: ${name}\nEmail: ${email}\n\nInterested in their own personalised Words of Life affirmation card.`,
        replyTo: email,
      }, { apiKey: Deno.env.get("LOVABLE_API_KEY"), idempotencyKey: `card-interest-${id}` });
      console.log("owner notification", JSON.stringify(result));
    }
    return reply({ ok: true });
  } catch {
    return reply({ error: "Could not process your interest. Please try again." }, 400);
  }
});