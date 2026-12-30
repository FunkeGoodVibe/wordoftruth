import { motion } from "framer-motion";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  {
    q: "What is Words of Life here to do?",
    a: "Our aim is to affirm your identity in a world that offers so many mixed messages about who you are. Personalised Bible promises create a moment to remember your worth and belonging in God.",
  },
  {
    q: "How does my personalised card work?",
    a: "Enter your name and save your short feeling check-in, then draw your card. We use words in your check-in to look for related Bible promise themes; when there is no match, we choose from the full collection. You can draw up to three cards each day.",
  },
  {
    q: "How can I express interest in my own card?",
    a: "After completing your feeling check-in and revealing a card, choose ‘Continue to your own card’ and leave your email. This expresses interest in a personalised physical card; it is not an order or a payment.",
  },
  {
    q: "Is the mobile app available?",
    a: "The Words of Life app is in development. App Store and Google Play releases are coming soon; you can explore the current prototype using the footer link.",
  },
];

const FaqSection = () => {
  return (
    <section className="relative z-10 px-6 sm:px-12 py-20 sm:py-28">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-12"
        >
          <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground mb-4">Questions</p>
          <h2 className="font-display text-4xl sm:text-5xl leading-tight mb-4 text-balance">
            A few <span className="italic gradient-text">gentle</span> answers
          </h2>
          <p className="text-base text-muted-foreground max-w-md mx-auto leading-relaxed">
            Everything you might wonder before you begin.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl bg-card/70 backdrop-blur-md border border-border/60 p-4 sm:p-6 shadow-soft"
        >
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, i) => (
              <AccordionItem key={faq.q} value={`item-${i}`} className="border-border/60 last:border-0">
                <AccordionTrigger className="text-left font-display text-lg hover:no-underline px-2 py-5">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed px-2 pb-5">{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
};

export default FaqSection;
