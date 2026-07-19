import styles from "@/components/ui.module.css";

const SEGMENT_COUNT = 10;

type MicMeterProps = {
  level: number; // 0..1
  active: boolean;
};

export function MicMeter({ level, active }: MicMeterProps) {
  const litCount = active ? Math.round(Math.min(1, Math.max(0, level)) * SEGMENT_COUNT) : 0;

  return (
    <div
      className={styles.micMeter}
      role="img"
      aria-label={active ? `Microphone level ${Math.round(level * 100)} percent` : "Microphone inactive"}
    >
      {Array.from({ length: SEGMENT_COUNT }, (_, index) => {
        const lit = index < litCount;
        const shadeClass = index < SEGMENT_COUNT * 0.35 ? styles.micSegmentLow : index < SEGMENT_COUNT * 0.7 ? styles.micSegmentMid : styles.micSegmentHigh;

        return (
          <span
            key={index}
            className={`${styles.micSegment} ${styles.steppedSm} ${lit ? shadeClass : ""}`}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}
