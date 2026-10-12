import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BookOpen, Heart, Home, Sparkles, User, Users } from "lucide-react";
import { affirmations, themeLabel, type Affirmation } from "@/data/affirmations";
import { parables } from "@/data/parables";
import { dailyPromise, prettyDate, todayKey } from "@/lib/dailyPromise";
import ListenButton from "@/components/ListenButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import LaunchWaitlistForm from "@/components/LaunchWaitlistForm";
import CommunityTab from "@/components/webapp/CommunityTab";
import { useWebAppAuth } from "@/hooks/useWebAppAuth";

const NAME_KEY = "stillpoint:name";
const DRAWS_KEY = "stillpoint:draws";
const MAX_DRAWS = 3;

const normaliseName = (raw: string) => {
  const t = raw.trim().slice(0, 40);
  return t ? t.charAt(0).toUpperCase() + t.slice(1).toLowerCase() : "";
};

const TABS = [
  { id: "home", label: "Home", icon: Home },
  { id: "affirmations", label: "Affirmations", icon: Sparkles },
  { id: "community", label: "Community", icon: Users },
  { id: "bible", label: "Bible", icon: BookOpen },
  { id: "profile", label: "Profile", icon: User },
] as const;
type TabId = (typeof TABS)[number]["id"];

const PromiseCard = ({ promise, name }: { promise: Affirmation; name: string }) => (
  <div className="rounded-3xl border border-primary/20 bg-card/80 backdrop-blur p-6 shadow-soft text-center space-y-4">
    <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{themeLabel[promise.theme]}</p>
    {name && <p className="font-display italic text-muted-foreground">Dear <span className="gradient-text not-italic text-xl">{name}</span>,</p>}
    <p className="font-display text-2xl leading-snug text-balance">{promise.text}</p>
    <p className="text-sm text-muted-foreground">{promise.reference}</p>
    <ListenButton promise={promise} label />
  </div>
);

const HomeTab = ({ name }: { name: string }) => {
  const today = dailyPromise();
  const [count, setCount] = useState(0);
  const [drawn, setDrawn] = useState<Affirmation | null>(null);
  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem(DRAWS_KEY) || "{}");
      if (p.date === todayKey()) setCount(Math.min(MAX_DRAWS, p.count || 0));
    } catch { /* ignore */ }
  }, []);
  const left = MAX_DRAWS - count;
  const draw = () => {
    if (left <= 0) return;
    const pool = affirmations.filter((a) => a !== drawn);
    setDrawn(pool[Math.floor(Math.random() * pool.length)]);
    const next = count + 1;
    setCount(next);
    localStorage.setItem(DRAWS_KEY, JSON.stringify({ date: todayKey(), count: next }));
  };
  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm text-muted-foreground">{prettyDate(todayKey())}</p>
        <h1 className="font-display text-3xl">{name ? `Good day, ${name}` : "Good day"}</h1>
      </header>
      <section className="space-y-2">
        <h2 className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Today's promise</h2>
        <PromiseCard promise={today} name={name} />
      </section>
      <section className="space-y-3 text-center">
        <Button onClick={draw} disabled={left <= 0} className="rounded-full h-12 px-8 shadow-soft">
          {left > 0 ? "Draw a card" : "Come back tomorrow"}
        </Button>
        <p className="text-xs text-muted-foreground">
          {left > 0 ? `${left} of ${MAX_DRAWS} cards left today` : "That's all three cards for today."}
        </p>
        {drawn && <PromiseCard promise={drawn} name={name} />}
      </section>
    </div>
  );
};

const THEMES = Object.keys(themeLabel) as Affirmation["theme"][];
const AffirmationsTab = () => {
  const [theme, setTheme] = useState<Affirmation["theme"]>("peace");
  const list = useMemo(() => affirmations.filter((a) => a.theme === theme), [theme]);
  return (
    <div className="space-y-5">
      <h1 className="font-display text-3xl">Affirmations</h1>
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-5 px-5">
        {THEMES.map((t) => (
          <button
            key={t}
            onClick={() => setTheme(t)}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm transition-colors ${
              t === theme ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card/60 text-muted-foreground"
            }`}
          >
            {themeLabel[t]}
          </button>
        ))}
      </div>
      <ul className="space-y-3">
        {list.map((a, i) => (
          <li key={`${a.reference}-${i}`} className="rounded-2xl border border-border/60 bg-card/70 p-4 space-y-2">
            <p className="font-display text-lg leading-snug">{a.text}</p>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{a.reference}</span>
              <ListenButton promise={a} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

const BibleTab = ({ name }: { name: string }) => (
  <div className="space-y-5">
    <h1 className="font-display text-3xl">Parables</h1>
    <p className="text-sm text-muted-foreground">38 parables, retold with {name || "you"} as the faithful one.</p>
    <ul className="space-y-3">
      {parables.map((p) => (
        <li key={p.title} className="rounded-2xl border border-border/60 bg-card/70 p-4 space-y-1">
          <p className="font-display text-lg">{p.title}</p>
          <p className="text-xs text-muted-foreground">{p.reference}</p>
          <p className="text-sm leading-relaxed">{p.story.split("{name}").join(name || "you")}</p>
        </li>
      ))}
    </ul>
  </div>
);

const ProfileTab = ({ name, setName }: { name: string; setName: (n: string) => void }) => {
  const { user, signOut } = useWebAppAuth();
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Profile</h1>
      <label className="block space-y-2">
        <span className="text-sm text-muted-foreground">Your name</span>
        <Input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Your first name" className="rounded-full h-11" />
      </label>
      {user ? (
        <div className="rounded-2xl border border-border/60 bg-card/70 p-4 flex items-center justify-between gap-3">
          <span className="text-sm truncate">Signed in as {user.email}</span>
          <Button variant="outline" size="sm" className="rounded-full" onClick={signOut}>Sign out</Button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Sign in from the Community tab to connect with others.</p>
      )}
      <div className="rounded-2xl border border-primary/20 bg-card/70 p-5 space-y-3 text-center">
        <p className="font-display text-xl">Free to keep. Any amount if it moved you.</p>
        <Button asChild className="rounded-full"><Link to="/#donate"><Heart className="mr-2 h-4 w-4" />Donate any amount</Link></Button>
      </div>
      <div className="rounded-2xl border border-border/60 bg-card/70 p-5">
        <p className="text-sm text-muted-foreground text-center">The App Store and Google Play versions are coming soon.</p>
        <LaunchWaitlistForm />
      </div>
      <Link to="/" className="block text-center text-sm text-muted-foreground underline">Back to the website</Link>
    </div>
  );
};

const WebApp = () => {
  const { tab = "home" } = useParams();
  const navigate = useNavigate();
  const active: TabId = (TABS.some((t) => t.id === tab) ? tab : "home") as TabId;
  const [name, setNameState] = useState("");

  useEffect(() => {
    setNameState(normaliseName(localStorage.getItem(NAME_KEY) || ""));
    document.title = "Words of Life — App";
  }, []);
  const setName = (raw: string) => {
    const n = normaliseName(raw);
    setNameState(raw.trim() ? n : "");
    if (n) localStorage.setItem(NAME_KEY, n);
    else localStorage.removeItem(NAME_KEY);
  };

  return (
    <div className="min-h-screen flex justify-center">
      <div className="relative w-full max-w-md min-h-screen flex flex-col">
        <main className="flex-1 px-5 pt-8 pb-28">
          {active === "home" && <HomeTab name={name} />}
          {active === "affirmations" && <AffirmationsTab />}
          {active === "community" && <CommunityTab name={name} />}
          {active === "bible" && <BibleTab name={name} />}
          {active === "profile" && <ProfileTab name={name} setName={setName} />}
        </main>
        <nav className="fixed bottom-0 w-full max-w-md border-t border-border/60 bg-card/90 backdrop-blur pb-[env(safe-area-inset-bottom)]">
          <ul className="grid grid-cols-5">
            {TABS.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <button
                  onClick={() => navigate(id === "home" ? "/webapp" : `/webapp/${id}`)}
                  aria-current={active === id ? "page" : undefined}
                  className={`w-full flex flex-col items-center gap-1 py-3 text-[0.65rem] ${active === id ? "text-primary" : "text-muted-foreground"}`}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.7} />
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
};

export default WebApp;
