import { useCopy } from "../hooks/useCopy";
import { useShell } from "../i18n";

export function CopyButton({
  text,
  loadText,
  label,
  primary,
  onCopied,
}: {
  text: string;
  loadText?: () => Promise<string>;
  label: string;
  primary?: boolean;
  onCopied?: () => void;
}) {
  const { copied, copy } = useCopy();
  const { t } = useShell();

  const onClick = async () => {
    const value = text || (loadText ? await loadText() : "");
    if (!value) return;
    const ok = await copy(value);
    if (ok) onCopied?.();
  };

  return (
    <button
      type="button"
      className={`copy-btn${primary ? " copy-btn--primary" : ""}${copied ? " is-copied" : ""}`}
      onClick={() => void onClick()}
      aria-live="polite"
    >
      <span aria-hidden="true">{copied ? "✓" : "⧉"}</span>
      {copied ? t("copied") : label}
    </button>
  );
}
