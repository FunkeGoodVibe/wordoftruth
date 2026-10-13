import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Heart, MessageCircle, Send } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useWebAppAuth } from "@/hooks/useWebAppAuth";
import { dailyPromise, dailyPromiseIndex, todayKey } from "@/lib/dailyPromise";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const authSchema = z.object({
  email: z.string().trim().email("Please enter a valid email").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(72),
});
const textSchema = z.string().trim().min(1).max(1000);

const normaliseName = (raw: string) => {
  const t = raw.trim().slice(0, 40);
  return t ? t.charAt(0).toUpperCase() + t.slice(1).toLowerCase() : "Friend";
};

const SignIn = () => {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = authSchema.safeParse({ email, password });
    if (!p.success) return setMsg(p.error.issues[0].message);
    setBusy(true);
    setMsg("");
    const { error } =
      mode === "in"
        ? await supabase.auth.signInWithPassword({ email: p.data.email, password: p.data.password })
        : await supabase.auth.signUp({ email: p.data.email, password: p.data.password, options: { emailRedirectTo: `${window.location.origin}/webapp/community` } });
    setBusy(false);
    if (error) setMsg(error.message);
    else if (mode === "up") setMsg("Check your email to confirm your account, then sign in.");
  };

  const google = async () => {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (r.error) setMsg(r.error.message ?? "Google sign-in failed");
  };

  return (
    <div className="space-y-5">
      <h1 className="font-display text-3xl">Community</h1>
      <p className="text-sm text-muted-foreground">
        Optionally connect with others who resonate with the same promise today. Sign in to join.
      </p>
      <form onSubmit={submit} className="space-y-3">
        <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-full h-11" />
        <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-full h-11" />
        {msg && <p className="text-sm text-center text-muted-foreground">{msg}</p>}
        <Button type="submit" disabled={busy} className="w-full rounded-full h-11">{mode === "in" ? "Sign in" : "Create account"}</Button>
      </form>
      <Button variant="outline" onClick={google} className="w-full rounded-full h-11">Continue with Google</Button>
      <button onClick={() => setMode(mode === "in" ? "up" : "in")} className="block mx-auto text-sm text-muted-foreground underline">
        {mode === "in" ? "New here? Create an account" : "Already have an account? Sign in"}
      </button>
    </div>
  );
};

type Comment = { id: string; user_id: string; body: string; created_at: string };
type Message = { id: string; sender_id: string; recipient_id: string; body: string; created_at: string };

const Chat = ({ me, other, otherName, onBack }: { me: string; other: string; otherName: string; onBack: () => void }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const load = useCallback(async () => {
    const { data } = await supabase
      .from("direct_messages")
      .select("*")
      .or(`and(sender_id.eq.${me},recipient_id.eq.${other}),and(sender_id.eq.${other},recipient_id.eq.${me})`)
      .order("created_at");
    setMessages(data ?? []);
  }, [me, other]);
  useEffect(() => {
    load();
    const ch = supabase
      .channel(`dm-${me}-${other}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "direct_messages" }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [load, me, other]);
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = textSchema.safeParse(text);
    if (!p.success) return;
    setText("");
    await supabase.from("direct_messages").insert({ sender_id: me, recipient_id: other, body: p.data });
    load();
  };
  return (
    <div className="space-y-4">
      <button onClick={onBack} className="inline-flex items-center gap-2 text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4" />Back</button>
      <h1 className="font-display text-2xl">{otherName}</h1>
      <ul className="space-y-2">
        {messages.map((m) => (
          <li key={m.id} className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${m.sender_id === me ? "ml-auto bg-primary text-primary-foreground" : "bg-card border border-border/60"}`}>{m.body}</li>
        ))}
        {messages.length === 0 && <p className="text-sm text-muted-foreground">Say hello.</p>}
      </ul>
      <form onSubmit={send} className="flex gap-2">
        <Input value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} placeholder="Write a message" className="rounded-full h-11" />
        <Button type="submit" size="icon" className="rounded-full h-11 w-11 shrink-0" aria-label="Send"><Send className="h-4 w-4" /></Button>
      </form>
    </div>
  );
};

const CommunityTab = ({ name }: { name: string }) => {
  const { user, loading } = useWebAppAuth();
  const date = todayKey();
  const promise = dailyPromise(date);
  const [names, setNames] = useState<Record<string, string>>({});
  const [resonators, setResonators] = useState<string[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [chatWith, setChatWith] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [{ data: r }, { data: c }, { data: p }] = await Promise.all([
      supabase.from("resonances").select("user_id").eq("promise_date", date),
      supabase.from("promise_comments").select("*").eq("promise_date", date).order("created_at", { ascending: false }),
      supabase.from("profiles").select("id, display_name"),
    ]);
    setResonators([...new Set((r ?? []).map((x) => x.user_id))]);
    setComments(c ?? []);
    setNames(Object.fromEntries((p ?? []).map((x) => [x.id, x.display_name])));
  }, [date]);

  useEffect(() => {
    if (!user) return;
    // Make sure this member has a profile, named in the house style.
    supabase.from("profiles").select("id").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (!data) {
        const display = normaliseName(name || (user.user_metadata?.full_name as string) || user.email?.split("@")[0] || "");
        supabase.from("profiles").insert({ id: user.id, display_name: display }).then(load);
      }
    });
    load();
  }, [user, name, load]);

  if (loading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (!user) return <SignIn />;
  if (chatWith) return <Chat me={user.id} other={chatWith} otherName={names[chatWith] ?? "Friend"} onBack={() => setChatWith(null)} />;

  const iResonate = resonators.includes(user.id);
  const toggle = async () => {
    if (iResonate) await supabase.from("resonances").delete().eq("user_id", user.id).eq("promise_date", date);
    else await supabase.from("resonances").insert({ user_id: user.id, promise_date: date, promise_index: dailyPromiseIndex(date) });
    load();
  };
  const post = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = textSchema.safeParse(text);
    if (!p.success) return;
    setText("");
    await supabase.from("promise_comments").insert({ user_id: user.id, promise_date: date, body: p.data });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Community</h1>
      <div className="rounded-3xl border border-primary/20 bg-card/80 p-6 text-center space-y-3 shadow-soft">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Today's shared promise</p>
        <p className="font-display text-xl leading-snug">{promise.text}</p>
        <p className="text-sm text-muted-foreground">{promise.reference}</p>
        <Button variant={iResonate ? "default" : "outline"} onClick={toggle} className="rounded-full">
          <Heart className="mr-2 h-4 w-4" />{iResonate ? "This resonates with me" : "Does this resonate?"}
        </Button>
      </div>

      <section className="space-y-2">
        <h2 className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Resonating today · {resonators.length}</h2>
        <ul className="space-y-2">
          {resonators.filter((id) => id !== user.id).map((id) => (
            <li key={id} className="flex items-center justify-between rounded-2xl border border-border/60 bg-card/70 px-4 py-3">
              <span>{names[id] ?? "Friend"}</span>
              <Button size="sm" variant="ghost" className="rounded-full" onClick={() => setChatWith(id)}><MessageCircle className="mr-1 h-4 w-4" />Message</Button>
            </li>
          ))}
          {resonators.filter((id) => id !== user.id).length === 0 && <p className="text-sm text-muted-foreground">No one else yet today.</p>}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Reflections</h2>
        <form onSubmit={post} className="flex gap-2">
          <Input value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} placeholder="Share a reflection" className="rounded-full h-11" />
          <Button type="submit" size="icon" className="rounded-full h-11 w-11 shrink-0" aria-label="Post"><Send className="h-4 w-4" /></Button>
        </form>
        <ul className="space-y-2">
          {comments.map((c) => (
            <li key={c.id} className="rounded-2xl border border-border/60 bg-card/70 px-4 py-3">
              <p className="text-xs text-muted-foreground">{names[c.user_id] ?? "Friend"}</p>
              <p className="text-sm">{c.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default CommunityTab;
