import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ClipboardList, ExternalLink, HeartHandshake, Instagram, ShoppingBag, Shuffle, Sparkles } from "lucide-react";
import AffirmationCard from "@/components/AffirmationCard";
import CardInterestSection from "@/components/CardInterestSection";
import { canExpressCardInterest } from "@/lib/cardJourney";
import PromisesLibrary from "@/components/PromisesLibrary";
import AppDownloadSection from "@/components/AppDownloadSection";
import ContactSection from "@/components/ContactSection";
import FaqSection from "@/components/FaqSection";
import ParablesSection from "@/components/ParablesSection";
import ListenButton from "@/components/ListenButton";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { affirmations, type Affirmation } from "@/data/affirmations";
import { themesForFeeling } from "@/lib/feelingMatch";

const NAME_STORAGE_KEY = "stillpoint:name";
const DRAWS_STORAGE_KEY = "stillpoint:draws";
const FEELING_STORAGE_KEY = "stillpoint:feeling";
const MAX_DRAWS_PER_DAY = 3;

// "First letter uppercase, rest lowercase" no matter what was typed.
const normaliseName = (raw: string) => {
  const trimmed = raw.trim().slice(0, 40);
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
};

const dayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, "0")}-${`${d.getDate()}`.padStart(2, "0")}`;
};

const drawRandom = (exclude?: Affirmation | null, feeling = ""): Affirmation => {
  const trimmedFeeling = feeling.trim();
  const themes = themesForFeeling(trimmedFeeling);
  let pool = themes.length ? affirmations.filter((a) => themes.includes(a.theme)) : affirmations;
  if (exclude) pool = pool.filter((a) => a.text !== exclude.text);
  if (!pool.length) pool = affirmations;
  return pool[Math.floor(Math.random() * pool.length)];
};

const Index = () => {
  const [revealed, setRevealed] = useState(false);
  const [current, setCurrent] = useState<Affirmation | null>(null);
  const [drawCount, setDrawCount] = useState(0);
  const [name, setName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [feeling, setFeeling] = useState("");
  const [savedFeeling, setSavedFeeling] = useState("");
  const [feelingSaved, setFeelingSaved] = useState(false);

  const [interestOpen, setInterestOpen] = useState(false);
  const experienceComplete = canExpressCardInterest(name, feelingSaved, savedFeeling, revealed && !!current);

  const drawsLeft = Math.max(0, MAX_DRAWS_PER_DAY - drawCount);

  const recordDraw = useCallback(() => {
    setDrawCount((c) => {
      const next = c + 1;
      window.localStorage.setItem(DRAWS_STORAGE_KEY, JSON.stringify({ date: dayKey(), count: next }));
      return next;
    });
  }, []);

  useEffect(() => {
    const saved = window.localStorage.getItem(NAME_STORAGE_KEY);
    if (saved) {
      const normalisedSaved = normaliseName(saved);
      setName(normalisedSaved);
      setNameInput(normalisedSaved);
      if (normalisedSaved !== saved) {
        window.localStorage.setItem(NAME_STORAGE_KEY, normalisedSaved);
      }
    }

    try {
      const raw = window.localStorage.getItem(DRAWS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { date?: string; count?: number };
        if (parsed.date === dayKey() && typeof parsed.count === "number") {
          setDrawCount(Math.min(MAX_DRAWS_PER_DAY, Math.max(0, parsed.count)));
        }
      }
    } catch {
      /* ignore malformed value */
    }

    try {
      const rawFeeling = window.localStorage.getItem(FEELING_STORAGE_KEY);
      if (rawFeeling) {
        const parsedFeeling = JSON.parse(rawFeeling) as { date?: string; text?: string };
        if (parsedFeeling.date === dayKey() && typeof parsedFeeling.text === "string") {
          setSavedFeeling(parsedFeeling.text);
          setFeeling(parsedFeeling.text);
          setFeelingSaved(true);
        }
      }
    } catch {
      /* ignore malformed value */
    }
  }, []);

  const handleFeelingSave = useCallback(() => {
    const trimmed = feeling.trim().slice(0, 300);
    setSavedFeeling(trimmed);
    setFeeling(trimmed);
    setFeelingSaved(true);
    if (trimmed) {
      window.localStorage.setItem(FEELING_STORAGE_KEY, JSON.stringify({ date: dayKey(), text: trimmed }));
    } else {
      window.localStorage.removeItem(FEELING_STORAGE_KEY);
    }
  }, [feeling]);

  // The name updates automatically as it is typed — no save button needed.
  useEffect(() => {
    const normalised = normaliseName(nameInput);
    setName(normalised);
    if (normalised) {
      window.localStorage.setItem(NAME_STORAGE_KEY, normalised);
    } else {
      window.localStorage.removeItem(NAME_STORAGE_KEY);
    }
  }, [nameInput]);

  const handleDraw = useCallback(() => {
    if (!revealed && drawsLeft > 0 && name && feelingSaved && savedFeeling.trim()) {
      setCurrent(drawRandom(null, savedFeeling));
      setRevealed(true);
      recordDraw();
    }
  }, [revealed, drawsLeft, recordDraw, savedFeeling, name, feelingSaved]);

  const handleNew = useCallback(() => {
    if (drawsLeft <= 0) return;
    // Flip back, then change card after the flip completes
    setRevealed(false);
    window.setTimeout(() => {
      setCurrent((prev) => drawRandom(prev, savedFeeling));
      setRevealed(true);
      recordDraw();
    }, 700);
  }, [drawsLeft, recordDraw, savedFeeling]);

  useEffect(() => {
    document.title = "Words of Life — A Promise for Who You Are";
  }, []);

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Soft floating orbs */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-[10%] left-[8%] h-72 w-72 rounded-full bg-primary/20 blur-3xl animate-float" />
        <div
          className="absolute bottom-[12%] right-[6%] h-96 w-96 rounded-full bg-accent/30 blur-3xl animate-float"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute top-[40%] right-[20%] h-64 w-64 rounded-full bg-mint/30 blur-3xl animate-float"
          style={{ animationDelay: "4s" }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 sm:px-12 py-6">
        <div className="flex items-center gap-2 font-display text-lg">
          <Sparkles className="h-4 w-4 text-primary" strokeWidth={1.8} />
          <span className="tracking-tight">Words of Life</span>
        </div>
        <nav aria-label="Main navigation" className="flex items-center gap-4 text-sm sm:gap-7">
          <a href="#digital-experience" className="text-primary hover:underline">Your moment</a>
        </nav>
      </header>

      <section id="digital-experience" className="relative z-10 flex flex-col items-center justify-center px-6 pt-8 pb-16 sm:pt-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-2xl mb-10 sm:mb-14 space-y-5"
        >
          <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
            Your identity. Not the world’s noise.
          </p>
          <h1 className="font-display text-4xl sm:text-6xl leading-[1.08] text-balance">
            {name ? <>Hello, <span className="italic gradient-text">{name}</span>.<br />You are more than the noise.</> : <>A moment to remember<br /><span className="italic gradient-text">who you are.</span></>}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed">
            In a world of mixed messages about your identity, pause with a promise that reminds you of your real worth.
          </p>
          <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
            Add your name, complete a short feeling check-in, then turn over your personalised card. Afterwards, you can express interest in a card of your own.
          </p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-w-sm mx-auto pt-2"
          >
            {!name && (
              <>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1, duration: 0.6 }}
                  className="text-[11px] uppercase tracking-[0.3em] text-primary/70 mb-2 text-center"
                >
                  ✨ Personalise your card
                </motion.p>
                <motion.div
                  aria-hidden
                  className="absolute -inset-1 rounded-full bg-primary/20 blur-xl pointer-events-none"
                  animate={{ opacity: [0.25, 0.55, 0.25], scale: [0.98, 1.02, 0.98] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                />
              </>
            )}
            <motion.div
              className="relative flex items-center justify-center"
              animate={name ? {} : { y: [0, -3, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <motion.div
                animate={
                  name
                    ? {}
                    : {
                        boxShadow: [
                          "0 0 0 0 hsl(var(--primary) / 0)",
                          "0 0 0 8px hsl(var(--primary) / 0.15)",
                          "0 0 0 0 hsl(var(--primary) / 0)",
                        ],
                      }
                }
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                className="rounded-full w-full max-w-[280px]"
              >
                <Input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder={name ? "Change your name" : "What shall we call you?"}
                  aria-label="Your name"
                  maxLength={40}
                  className="rounded-full bg-background/80 backdrop-blur border-primary/30 h-11 px-5 text-center focus-visible:ring-primary/40 focus-visible:border-primary/60 transition-all"
                />
              </motion.div>
            </motion.div>
          </motion.div>

          <div className="max-w-sm mx-auto pt-4 space-y-2 text-left">
            <label htmlFor="feeling" className="block text-[11px] uppercase tracking-[0.3em] text-muted-foreground text-center">
              {name ? `How are you feeling today, ${name}?` : "How are you feeling today?"}
            </label>
            <Textarea
              id="feeling"
              value={feeling}
              onChange={(e) => {
                setFeeling(e.target.value.slice(0, 300));
                if (feelingSaved) setFeelingSaved(false);
              }}
              maxLength={300}
              rows={2}
              placeholder="e.g. a little anxious about work…"
              className="rounded-2xl bg-background/80 backdrop-blur border-primary/30 resize-none focus-visible:ring-primary/40"
            />
            <div className="flex justify-center pt-1">
              <Button
                type="button"
                size="sm"
                onClick={handleFeelingSave}
                disabled={!feeling.trim()}
                className="rounded-full px-6 h-9 text-sm shadow-soft"
              >
                {feelingSaved && savedFeeling === feeling.trim() ? "Saved ✓" : "Save"}
              </Button>
            </div>
            {feelingSaved && savedFeeling ? (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl bg-primary/10 border border-primary/25 px-4 py-3 text-center"
                role="status"
              >
                <p className="text-sm leading-relaxed">
                  <span className="font-display italic gradient-text">
                    {name ? `Thank you, ${name}. ` : "Thank you. "}
                  </span>
                  <span className="text-muted-foreground">
                    The card you draw will be chosen to relate to how you feel today.
                  </span>
                </p>
              </motion.div>
            ) : (
              <p className="text-xs text-muted-foreground italic text-center">
                Your feeling check-in: share what’s on your mind, then save it to choose a card for this moment.
              </p>
            )}
          </div>
        </motion.div>

        <AffirmationCard
          revealed={revealed}
          affirmation={current}
          onClick={handleDraw}
          name={name}
        />

        {/* Controls */}
        <div className="mt-10 flex flex-col items-center gap-4 min-h-16">
          {!revealed ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col items-center gap-3"
            >
              <Button
                size="lg"
                onClick={handleDraw}
                disabled={drawsLeft === 0 || !name || !feelingSaved || !savedFeeling.trim()}
                className="rounded-full px-8 h-12 text-base font-medium shadow-soft"
              >
                <Sparkles className="mr-2 h-4 w-4" strokeWidth={2} />
                Draw your card
              </Button>
              {drawsLeft > 0 && (!name || !feelingSaved || !savedFeeling.trim()) && <p className="text-xs text-muted-foreground text-center max-w-xs">Add your name and save your feeling check-in before drawing your card.</p>}
              {drawsLeft === 0 && (
                <p className="text-xs text-muted-foreground italic text-center max-w-xs">
                  That's all three cards for today. Come back tomorrow for a fresh word.
                </p>
              )}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.6 }}
              className="flex flex-col items-center gap-3"
            >
              {current && (
                <ListenButton
                  promise={{ text: current.text, reference: current.reference }}
                  label
                />
              )}
              {drawsLeft > 0 && (
                <Button
                  variant="ghost"
                  onClick={handleNew}
                  className="rounded-full px-6 h-11 text-sm hover:bg-primary/10"
                >
                  <Shuffle className="mr-2 h-4 w-4" strokeWidth={1.8} />
                  Draw another
                </Button>
              )}
              <p className="text-xs text-muted-foreground italic text-center max-w-xs">
                {drawsLeft === 0
                  ? "That's all three cards for today. Come back tomorrow for a fresh word."
                  : drawCount === 1
                    ? `Sit with it for a moment. ${drawsLeft} draws left today.`
                    : `${drawCount} of ${MAX_DRAWS_PER_DAY} cards drawn today.`}
              </p>
            </motion.div>
          )}
        </div>
        {experienceComplete && (
          <Button className="mt-8 rounded-full px-7 h-12" variant="outline" onClick={() => setInterestOpen(true)}>
            Continue to your own card
          </Button>
        )}
      </section>
      {experienceComplete && interestOpen && <CardInterestSection name={name} />}
      <FaqSection />
      <div className="relative z-10 mx-auto max-w-3xl space-y-3 px-6 pb-12 sm:px-12">
        <details className="group rounded-2xl border border-border/70 bg-card/60">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
            The app in development
            <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
          </summary>
          <AppDownloadSection name={name} />
        </details>
        <details id="project-contact" className="group rounded-2xl border border-border/70 bg-card/60">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
            Get in touch
            <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
          </summary>
          <ContactSection />
        </details>
      </div>

      <section aria-labelledby="own-card-title" className="relative z-10 mx-auto max-w-4xl px-6 pb-16 sm:px-12">
        <div className="rounded-3xl border border-primary/20 bg-card/80 px-7 py-10 text-center shadow-soft sm:px-12 sm:py-12">
          <ShoppingBag aria-hidden="true" className="mx-auto mb-5 h-7 w-7 text-primary" strokeWidth={1.5} />
          <p className="mb-3 text-xs uppercase tracking-[0.25em] text-muted-foreground">A reminder beyond this moment</p>
          <h2 id="own-card-title" className="font-display text-3xl leading-tight sm:text-4xl">Make this encouragement <span className="italic gradient-text">your own.</span></h2>
          <p className="mx-auto mt-5 max-w-lg leading-relaxed text-muted-foreground">A personalised affirmation card is a reminder of your worth and belonging that you can keep close, or share with someone you love.</p>
          <Button size="lg" disabled className="mt-7 min-h-12 w-full rounded-full px-8 sm:w-auto" aria-describedby="store-link-status">
            <ShoppingBag aria-hidden="true" className="mr-2 h-4 w-4" /> Shop personalised cards
          </Button>
          <p id="store-link-status" className="mt-3 text-xs text-muted-foreground">Our online store link is coming soon. Purchases are not available here yet.</p>
        </div>
      </section>

      <section aria-labelledby="project-support-title" className="relative z-10 mx-auto max-w-4xl px-6 pb-16 sm:px-12">
        <div className="rounded-3xl border border-border/70 bg-card/60 px-7 py-10 text-center sm:px-12">
          <HeartHandshake aria-hidden="true" className="mx-auto mb-5 h-7 w-7 text-primary" strokeWidth={1.5} />
          <p className="mb-3 text-xs uppercase tracking-[0.25em] text-muted-foreground">Help this project grow</p>
          <h2 id="project-support-title" className="font-display text-3xl leading-tight sm:text-4xl">Be part of <span className="italic gradient-text">Words of Life.</span></h2>
          <p className="mx-auto mt-5 max-w-lg leading-relaxed text-muted-foreground">Help us share encouragement that affirms people's identity and worth. Choose how you'd like to support the project, entirely voluntarily.</p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col rounded-2xl border border-primary/20 bg-background/60 p-6">
              <h3 className="font-display text-2xl">Give voluntary support</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Contribute any amount you choose. Giving is optional and does not provide ownership or financial returns.</p>
              <Button size="lg" disabled className="mt-6 min-h-12 w-full whitespace-normal rounded-full px-4" aria-describedby="support-payment-status">Contributions coming soon</Button>
              <p id="support-payment-status" className="mt-3 text-xs leading-relaxed text-muted-foreground">Contributions aren't available yet. Our payment service needs reconnecting before we can accept support.</p>
            </div>
            <div className="flex flex-col rounded-2xl border border-border/70 bg-background/60 p-6">
              <h3 className="font-display text-2xl">Discuss investment</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Interested in helping shape the project's future? Get in touch to explore potential investment or share your skills.</p>
              <Button
            variant="outline"
            size="lg"
            className="mt-6 min-h-12 w-full whitespace-normal rounded-full px-4"
            aria-controls="project-contact"
            onClick={() => {
              const contact = document.getElementById("project-contact") as HTMLDetailsElement | null;
              if (!contact) return;
              contact.open = true;
              contact.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
              contact.querySelector<HTMLInputElement>("#contact-name")?.focus({ preventScroll: true });
            }}
          >
            Enquire about investing
          </Button>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">A conversation, not a commitment or investment offer. No financial returns are promised.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-6 pb-10 text-center space-y-4">
        <p className="font-display italic text-sm text-muted-foreground">
          made with quiet intention
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          <a
            href="https://www.instagram.com/wordsoflifeaffirmation"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Words of Life on Instagram"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <Instagram className="h-4 w-4" strokeWidth={1.8} />
            <span>Follow us on Instagram</span>
          </a>
          <a
            href="https://form.jotform.com/262603912130345"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Words of Life questionnaire"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <ClipboardList className="h-4 w-4" strokeWidth={1.8} />
            <span>Take the questionnaire</span>
          </a>
          <a
            href="https://words-of-life-mobile.calmrice18.chatgpt.site/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <ExternalLink className="h-4 w-4" strokeWidth={1.8} />
            <span>Try out the prototype</span>
          </a>
        </div>
        <details className="mx-auto max-w-5xl pt-2">
          <summary className="cursor-pointer text-xs text-muted-foreground transition-colors hover:text-primary">Explore more promises &amp; personalised parables</summary>
          <PromisesLibrary name={name} />
          <ParablesSection name={name} />
        </details>
      </footer>
    </main>
  );
};

export default Index;
