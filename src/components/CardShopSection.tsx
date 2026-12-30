import { ArrowDown, Gift, Heart, ShoppingBag, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Keep purchasing inactive until the owner supplies their exact Etsy listing. */
const CardShopSection = () => (
  <>
    <section id="pre-order" className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 pb-16 pt-10 sm:px-12 sm:pt-16 lg:grid-cols-2 lg:gap-16">
      <div className="space-y-7">
        <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/70 px-4 py-2 text-xs font-medium tracking-wide text-primary">
          <ShoppingBag className="h-3.5 w-3.5" /> Personalised cards · Pre-order on Etsy
        </p>
        <h1 className="font-display text-5xl leading-[1.08] sm:text-6xl lg:text-7xl">
          A little faith.<br />A little hope.<br /><span className="italic gradient-text">A card just for you.</span>
        </h1>
        <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
          Your name. A Bible promise. A reminder you can hold close. Pre-order personalised Words of Life affirmation cards through our Etsy store, for yourself or someone you love.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button size="lg" disabled className="h-12 rounded-full px-7 opacity-80 disabled:opacity-80">
            <ShoppingBag className="mr-2 h-4 w-4" /> Pre-order on Etsy
          </Button>
          <Button size="lg" variant="outline" asChild className="h-12 rounded-full bg-card/60 px-6">
            <a href="#prize-draw"><Gift className="mr-2 h-4 w-4" /> Win a personalised card</a>
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">The Etsy pre-order link will be added here shortly.</p>
        <div className="flex flex-wrap gap-x-6 gap-y-3 border-t border-border/70 pt-6 text-sm text-muted-foreground">
          <span className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /> Personalised with a name</span>
          <span className="flex items-center gap-2"><Heart className="h-4 w-4 text-primary" /> Rooted in scripture</span>
          <span className="flex items-center gap-2"><Gift className="h-4 w-4 text-primary" /> A meaningful gift</span>
        </div>
      </div>
      <figure className="relative mx-auto flex min-h-[440px] w-full max-w-md items-center justify-center rounded-[3rem] border border-primary/10 bg-secondary/60 px-8 pb-16 pt-12 sm:min-h-[510px]">
        <div aria-hidden="true" className="absolute h-80 w-60 translate-x-5 -rotate-6 rounded-3xl border border-primary/20 bg-primary-soft/60 shadow-soft" />
        <div className="relative flex min-h-[340px] w-full max-w-[265px] rotate-3 flex-col items-center justify-center rounded-3xl border border-primary/20 bg-card-front px-6 py-9 text-center shadow-card">
          <Sparkles className="mb-7 h-7 w-7 text-primary" strokeWidth={1.3} />
          <p className="font-display text-lg italic text-muted-foreground">Dear</p>
          <p className="mb-6 font-display text-4xl italic text-primary">Grace</p>
          <p className="font-display text-2xl leading-relaxed">“I have loved you with an everlasting love.”</p>
          <p className="mt-5 text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Jeremiah 31:3</p>
          <p className="mt-8 font-display text-xs text-primary">Words of Life</p>
        </div>
        <figcaption className="absolute bottom-6 left-4 right-4 text-center text-xs text-muted-foreground">Illustrative card preview · Personalised with your chosen name</figcaption>
      </figure>
    </section>

    <section aria-labelledby="personalised-heading" className="relative z-10 mx-auto max-w-6xl px-6 py-12 sm:px-12">
      <div className="grid gap-8 rounded-3xl border border-border/60 bg-card/60 p-8 sm:grid-cols-3 sm:p-10">
        {[
          ["01", "Make it personal", "A name turns a simple Bible promise into a reminder that feels truly theirs."],
          ["02", "Pre-order on Etsy", "See the listing for pricing, personalisation options and dispatch information before ordering."],
          ["03", "Give encouragement", "For a thoughtful gift, a new chapter, or a little hope in the everyday."],
        ].map(([number, title, text]) => (
          <div key={number}>
            <p className="mb-3 text-xs tracking-widest text-primary">{number}</p>
            <h2 id={number === "01" ? "personalised-heading" : undefined} className="mb-3 font-display text-2xl">{title}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>
    </section>

    <section id="prize-draw" aria-labelledby="prize-heading" className="relative z-10 mx-auto max-w-4xl px-6 py-14 sm:px-12">
      <div className="rounded-[2rem] border border-primary/20 bg-primary/5 p-8 text-center sm:p-12">
        <Gift className="mx-auto mb-5 h-8 w-8 text-primary" strokeWidth={1.5} />
        <p className="mb-4 text-xs uppercase tracking-[0.3em] text-primary">A little gift of hope</p>
        <h2 id="prize-heading" className="font-display text-3xl sm:text-4xl">Win your own <span className="italic gradient-text">personalised card.</span></h2>
        <p className="mx-auto mt-5 max-w-lg leading-relaxed text-muted-foreground">We’re preparing a prize draw for a personalised Words of Life affirmation card. Once entries open, you’ll be able to enter with your name and email address here.</p>
        <p className="mx-auto mt-5 max-w-lg rounded-2xl border border-primary/15 bg-card/70 p-4 text-sm text-muted-foreground">Entries are not open yet. The closing date, eligibility and full draw rules will be published before we collect entries.</p>
      </div>
    </section>
    <div className="relative z-10 pb-6 text-center">
      <a href="#digital-experience" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">Try a free digital affirmation <ArrowDown className="h-4 w-4" /></a>
    </div>
  </>
);

export default CardShopSection;