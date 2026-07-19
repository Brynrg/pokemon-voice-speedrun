import { useEffect, useState } from "react";
import { PokeBallIndicator } from "@/components/PokeBallIndicator";
import styles from "@/components/ui.module.css";

type PokemonStageProps = {
  imageSrc: string | null;
  ready: boolean;
  alt: string;
  streak: number;
  correctFlash: boolean;
  milestonePulse: boolean;
  wrongInvert: boolean;
};

export function PokemonStage({ imageSrc, ready, alt, streak, correctFlash, milestonePulse, wrongInvert }: PokemonStageProps) {
  const [broken, setBroken] = useState<boolean>(false);

  useEffect(() => {
    setBroken(false);
  }, [imageSrc]);

  const loading = !ready || !imageSrc;
  const frameClass = `${styles.bezel} ${styles.stepped} ${correctFlash ? styles.bezelConfirm : ""}`;
  const screenClass = `${styles.screen} ${wrongInvert ? styles.polarityInvert : ""}`;

  return (
    <section className={frameClass}>
      <div className={screenClass}>
        {loading ? (
          <p className={styles.stageLoading}>Reading cartridge...</p>
        ) : broken ? (
          <p className={styles.stageLoading}>No signal.</p>
        ) : (
          <img className={styles.stageImg} src={imageSrc} alt={alt} draggable={false} onError={() => setBroken(true)} />
        )}

        <PokeBallIndicator loading={loading} streak={streak} milestonePulse={milestonePulse} />
      </div>
    </section>
  );
}
