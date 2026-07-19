import styles from "@/components/ui.module.css";

const TOTAL_CELLS = 151;

type ProgressGridProps = {
  /** Number of Pokemon already confirmed (0..151). The cell at this index
   * is the one currently in play. */
  completed: number;
};

export function ProgressGrid({ completed }: ProgressGridProps) {
  return (
    <div className={styles.progressGrid} role="img" aria-label={`${completed} of ${TOTAL_CELLS} Pokemon confirmed`}>
      {Array.from({ length: TOTAL_CELLS }, (_, index) => {
        const lit = index < completed;
        const current = index === completed;
        const stateClass = lit ? styles.progressCellLit : current ? styles.progressCellCurrent : "";

        return <span key={index} className={`${styles.progressCell} ${styles.steppedSm} ${stateClass}`} aria-hidden="true" />;
      })}
    </div>
  );
}
