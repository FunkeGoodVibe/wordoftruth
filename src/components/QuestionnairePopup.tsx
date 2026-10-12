import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

const SURVEY_URL = "https://form.jotform.com/262603912130345";
const STORAGE_KEY = "wol:survey";
const SESSION_KEY = "wol:survey-shown";
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;

const canShow = () => {
  try {
    if (window.sessionStorage.getItem(SESSION_KEY)) return false;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return true;
    const s = JSON.parse(raw) as { status?: string; until?: number };
    if (s.status === "done") return false;
    if (s.status === "snoozed" && typeof s.until === "number" && s.until > Date.now()) return false;
  } catch {
    /* ignore */
  }
  return true;
};

const signupSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
});

const QuestionnairePopup = ({ engaged, name }: { engaged: boolean; name?: string }) => {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState(name ?? "");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (name && !fullName) setFullName(name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);

  useEffect(() => {
    if (engaged && canShow()) {
      window.sessionStorage.setItem(SESSION_KEY, "1");
      setOpen(true);
    }
  }, [engaged]);

  const snooze = () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ status: "snoozed", until: Date.now() + SNOOZE_MS }));
    setOpen(false);
  };

  const take = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = signupSchema.safeParse({ name: fullName, email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your details");
      return;
    }
    setError("");
    // Open the tab synchronously so pop-up blockers allow it.
    const tab = window.open("about:blank", "_blank");
    if (tab) tab.opener = null;
    setSaving(true);
    const { error: dbError } = await supabase
      .from("questionnaire_signups")
      .insert({ name: parsed.data.name, email: parsed.data.email.toLowerCase() });
    setSaving(false);
    if (dbError) {
      tab?.close();
      setError("We couldn't save your details just now. Please try again.");
      return;
    }
    if (tab) tab.location.href = SURVEY_URL;
    else window.location.href = SURVEY_URL;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ status: "done" }));
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : snooze())}>
      <DialogContent className="rounded-3xl border-primary/20 bg-card/95 backdrop-blur text-center sm:max-w-md">
        <DialogHeader className="items-center space-y-3">
          <Sparkles className="h-6 w-6 text-primary" strokeWidth={1.6} />
          <DialogTitle className="font-display text-3xl leading-tight text-center">
            {name ? (
              <>
                {name}, help shape <span className="italic gradient-text">Words of Life</span>
              </>
            ) : (
              <>
                Help shape <span className="italic gradient-text">Words of Life</span>
              </>
            )}
          </DialogTitle>
          <DialogDescription className="text-base leading-relaxed text-center">
            Take our short questionnaire and get 10% off your first order when the app is released.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={take} className="flex flex-col gap-2 pt-2 text-left">
          <Input
            aria-label="Your name"
            placeholder="Your name"
            value={fullName}
            maxLength={100}
            onChange={(e) => setFullName(e.target.value)}
            className="rounded-full h-11"
          />
          <Input
            aria-label="Your email"
            type="email"
            placeholder="Your email"
            value={email}
            maxLength={255}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-full h-11"
          />
          {error && <p className="text-sm text-destructive text-center">{error}</p>}
          <Button type="submit" disabled={saving} className="rounded-full h-11 shadow-soft mt-1">
            {saving ? "Saving…" : "Take the questionnaire"}
          </Button>
          <Button type="button" variant="ghost" onClick={snooze} className="rounded-full h-10 hover:bg-primary/10">
            Maybe later
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default QuestionnairePopup;
