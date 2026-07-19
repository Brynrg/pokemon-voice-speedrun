import styles from "@/components/ui.module.css";

type PokeBallIndicatorProps = {
  loading: boolean;
  streak: number;
  milestonePulse: boolean;
};

/**
 * The single, exactly-one-spot Poke Ball motif: a 2-tone pixel-circle built
 * from stacked clip-path shapes in --dmg-1/--dmg-4 (no SVG). It spins as the
 * image-load indicator, then settles into a static streak badge once the
 * sprite is ready - one instance, two states, never duplicated elsewhere.
 */
export function PokeBallIndicator({ loading, streak, milestonePulse }: PokeBallIndicatorProps) {
  const label = loading ? "Loading sprite" : `Current streak ${streak}`;
  const wrapperClass = [
    styles.pokeball,
    loading ? styles.pokeballLoading : styles.pokeballIdle,
    milestonePulse ? styles.pokeballMilestone : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapperClass} role="status" aria-label={label}>
      <div className={styles.pokeballBody}>
        <span className={styles.pokeballButton} />
      </div>
      {!loading && streak > 0 ? <span className={styles.pokeballBadge}>{streak}</span> : null}
    </div>
  );
}
