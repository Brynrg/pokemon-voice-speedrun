import { MicMeter } from "@/components/MicMeter";
import { SegmentedDigits } from "@/components/SegmentedDigits";
import styles from "@/components/ui.module.css";
import type { SpeechStatus } from "@/lib/speech/SpeechProvider";

export type InputMode = "voice" | "tap";

type TopBarProps = {
  timerLabel: string;
  progressLabel: string;
  mode: InputMode;
  canUseVoice: boolean;
  micStatus: SpeechStatus;
  micDetail?: string;
  micLevel: number;
  difficulty: 1 | 2;
  penaltyFlash: boolean;
  onToggleMode: () => void;
};

function micLabel(status: SpeechStatus, detail?: string): string {
  switch (status) {
    case "listening":
      return "listening";
    case "starting":
      return "starting";
    case "denied":
      return "denied";
    case "error":
      return detail ? `error (${detail})` : "error";
    case "unsupported":
      return "unsupported";
    default:
      return "idle";
  }
}

export function TopBar({
  timerLabel,
  progressLabel,
  mode,
  canUseVoice,
  micStatus,
  micDetail,
  micLevel,
  difficulty,
  penaltyFlash,
  onToggleMode,
}: TopBarProps) {
  const listening = micStatus === "listening";
  const micIsVoiceMode = mode === "voice";

  return (
    <section className={styles.topBar}>
      <article className={`${styles.metric} ${styles.stepped}`}>
        <span>Timer</span>
        <SegmentedDigits value={timerLabel} ghost="88:88.88" ariaLabel={`Elapsed time ${timerLabel}`} />
        {penaltyFlash ? <span className={styles.penaltyFlash}>+1s</span> : null}
      </article>

      <article className={`${styles.metric} ${styles.stepped}`}>
        <span>Question</span>
        <SegmentedDigits value={progressLabel} ghost="888 / 888" ariaLabel={`Progress ${progressLabel}`} />
      </article>

      <article className={`${styles.metric} ${styles.stepped} ${styles.modeCard}`}>
        <div>
          <span>Mode</span>
          <strong className={styles.modeValue}>{mode.toUpperCase()}</strong>
          <div>
            Mic: <span className={listening ? styles.statusOk : micStatus === "denied" ? styles.statusBad : ""}>{micLabel(micStatus, micDetail)}</span>
          </div>
          {!canUseVoice ? <div className={styles.micHint}>Allow microphone for VOICE, or use TAP</div> : null}
          {micIsVoiceMode ? <MicMeter level={micLevel} active={listening} /> : null}
          <div>Difficulty: L{difficulty}</div>
        </div>

        <button
          type="button"
          className={`${styles.modeButton} ${styles.stepped}`}
          onClick={onToggleMode}
          disabled={!canUseVoice && mode === "tap"}
        >
          {mode === "voice" ? "Use TAP" : "Use VOICE"}
        </button>
      </article>
    </section>
  );
}
