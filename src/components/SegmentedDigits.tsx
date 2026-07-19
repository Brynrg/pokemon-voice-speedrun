import styles from "@/components/ui.module.css";

type SegmentedDigitsProps = {
  value: string;
  ghost: string;
  ariaLabel: string;
};

/** Two stacked text layers, pure CSS: a low-opacity "ghost" full-segment
 * string behind the live tabular-nums digits, like an idle LCD readout. */
export function SegmentedDigits({ value, ghost, ariaLabel }: SegmentedDigitsProps) {
  return (
    <span className={styles.digitWrap} aria-label={ariaLabel} role="text">
      <span className={styles.digitGhost} aria-hidden="true">
        {ghost}
      </span>
      <span className={styles.digitLive}>{value}</span>
    </span>
  );
}
