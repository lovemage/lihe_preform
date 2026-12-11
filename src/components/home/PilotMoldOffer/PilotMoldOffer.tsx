import Button from "@/components/ui/Button/Button";
import styles from "./PilotMoldOffer.module.css";

type PilotMoldOfferProps = {
  title: string;
  text: string;
  ctaLabel: string;
};

/** Offer that applies to every mold order: a free pilot mold test. */
export default function PilotMoldOffer({ title, text, ctaLabel }: PilotMoldOfferProps) {
  return (
    <section className={styles.section} aria-labelledby="pilot-mold-offer">
      <div className={styles.inner}>
        <div>
          <h2 id="pilot-mold-offer" className={styles.title}>{title}</h2>
          <p className={styles.text}>{text}</p>
        </div>
        <Button href="/contact" variant="primary" size="lg" className={styles.cta}>
          {ctaLabel}
        </Button>
      </div>
    </section>
  );
}
