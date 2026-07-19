import styles from "@/components/ui.module.css";

type VoiceHUDProps = {
  transcript: string;
  lastAcceptedName: string;
};

export function VoiceHUD({ transcript, lastAcceptedName }: VoiceHUDProps) {
  return (
    <section className={`${styles.voiceHud} ${styles.stepped}`}>
      <p className={styles.hudLine}>Live transcript: {transcript || "..."}</p>
      {lastAcceptedName ? <div className={`${styles.toast} ${styles.stepped}`}>Accepted: {lastAcceptedName}</div> : null}
    </section>
  );
}
