import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const emailSchema = z.string().trim().email("Please enter a valid email address.").max(255);

const CardInterestSection = ({ name }: { name: string }) => {
  const section = useRef<HTMLElement>(null);
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [error, setError] = useState("");
  const saveInterest = useMutation({
    mutationFn: async (address: string) => {
      const { data, error } = await supabase.functions.invoke("submit-card-interest", {
        body: { name, email: address, trap },
      });
      if (error || !data?.ok) throw new Error("We couldn’t save your interest. Please try again.");
    },
    onError: (error: Error) => setError(error.message),
  });

  useEffect(() => {
    section.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    section.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section ref={section} tabIndex={-1} id="card-interest" aria-labelledby="card-interest-heading" className="relative z-10 mx-auto max-w-2xl scroll-mt-8 px-6 py-10 outline-none">
      <div className="rounded-3xl border border-primary/20 bg-card/70 p-7 text-center shadow-soft sm:p-10">
        <Heart className="mx-auto mb-5 h-7 w-7 text-primary" strokeWidth={1.5} />
        <p className="mb-3 text-xs uppercase tracking-[0.3em] text-primary">Carry this reminder with you</p>
        <h2 id="card-interest-heading" className="font-display text-3xl sm:text-4xl">A card of your <span className="italic gradient-text">own, {name}.</span></h2>
        <p className="mt-5 text-muted-foreground leading-relaxed">Would you like a personalised physical affirmation card? Leave your email to express interest and hear about getting your own. No order or payment is required.</p>
        {saveInterest.isSuccess ? (
          <p role="status" className="mt-6 rounded-2xl bg-primary/10 p-5 text-sm">Thank you, {name}. Your interest has been saved.</p>
        ) : (
          <form className="mt-6 space-y-4 text-left" onSubmit={(event) => {
            event.preventDefault();
            setError("");
            const parsed = emailSchema.safeParse(email);
            if (!parsed.success) { setError(parsed.error.issues[0].message); return; }
            saveInterest.mutate(parsed.data);
          }}>
            <label htmlFor="card-interest-email" className="block text-sm">Your email address</label>
            <Input id="card-interest-email" type="email" autoComplete="email" required maxLength={255} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="h-12 rounded-xl" />
            <div hidden aria-hidden="true"><label>Leave empty<input name="trap" tabIndex={-1} autoComplete="off" value={trap} onChange={(event) => setTrap(event.target.value)} /></label></div>
            <p className="text-xs text-muted-foreground">By submitting, you agree to be contacted about personalised cards. Your feeling check-in is not included.</p>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={saveInterest.isPending} className="w-full rounded-full h-12">{saveInterest.isPending ? "Saving…" : "I’m interested in my own card"}</Button>
          </form>
        )}
      </div>
    </section>
  );
};

export default CardInterestSection;