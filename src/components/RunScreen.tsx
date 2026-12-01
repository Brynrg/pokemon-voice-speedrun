import { PokemonStage } from "@/components/PokemonStage";
import { ProgressGrid } from "@/components/ProgressGrid";
import { TapChoices, type TapOption } from "@/components/TapChoices";
import { TopBar, type InputMode } from "@/components/TopBar";
import { VoiceHUD } from "@/components/VoiceHUD";
import styles from "@/components/ui.module.css";
import type { SpeechStatus } from "@/lib/speech/SpeechProvider";

type RunScreenProps = {
  timerLabel: string;
  progressLabel: string;
  completedCount: number;
  mode: InputMode;
  canUseVoice: boolean;
  micStatus: SpeechStatus;
  micDetail?: string;
  micLevel: number;
  difficulty: 1 | 2;
  banner: string;
  imageSrc: string | null;
  imageReady: boolean;
  imageAlt: string;
  transcript: string;
  lastAcceptedName: string;
  tapOptions: TapOption[];
  tapShake: boolean;
  streak: number;
  correctFlash: boolean;
  milestonePulse: boolean;
  wrongInvert: boolean;
  penaltyFlash: boolean;
  onToggleMode: () => void;
  onTapChoice: (id: number) => void;
};

export function RunScreen({
  timerLabel,
  progressLabel,
  completedCount,
  mode,
  canUseVoice,
  micStatus,
  micDetail,
  micLevel,
  difficulty,
  banner,
  imageSrc,
  imageReady,
  imageAlt,
  transcript,
  lastAcceptedName,
  tapOptions,
  tapShake,
  streak,
  correctFlash,
  milestonePulse,
  wrongInvert,
  penaltyFlash,
  onToggleMode,
  onTapChoice,
}: RunScreenProps) {
  return (
    <section className={`${styles.shell} ${styles.stepped}`}>
      <TopBar
        timerLabel={timerLabel}
        progressLabel={progressLabel}
        mode={mode}
        canUseVoice={canUseVoice}
        micStatus={micStatus}
        micDetail={micDetail}
        micLevel={micLevel}
        difficulty={difficulty}
        penaltyFlash={penaltyFlash}
        onToggleMode={onToggleMode}
      />

      <ProgressGrid completed={completedCount} />

      {banner ? <div className={`${styles.banner} ${styles.stepped}`}>{banner}</div> : null}

      <PokemonStage
        imageSrc={imageSrc}
        ready={imageReady}
        alt={imageAlt}
        streak={streak}
        correctFlash={correctFlash}
        milestonePulse={milestonePulse}
        wrongInvert={wrongInvert}
      />

      <div className={styles.bottomRow}>
        {mode === "voice" ? (
          <VoiceHUD transcript={transcript} lastAcceptedName={lastAcceptedName} />
        ) : (
          <TapChoices options={tapOptions} shake={tapShake} onChoose={onTapChoice} />
        )}
      </div>
    </section>
  );
}
