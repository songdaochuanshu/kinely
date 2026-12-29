import { useState } from "react";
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
  const [failed, setFailed] = useState(false);

  const onClick = async () => {
    setFailed(false);
    try {
      const value = text || (loadText ? await loadText() : "");
      if (value && await copy(value)) {
        onCopied?.();
        return;
      }
    } catch {
      // Source loading and clipboard failures both leave the button available.
    }
    setFailed(true);
  };

  return (
    <button
      type="button"
      className={`copy-btn${primary ? " copy-btn--primary" : ""}${copied ? " is-copied" : ""}`}
      onClick={() => void onClick()}
      aria-live="polite"
    >
      <span aria-hidden="true">{copied ? "✓" : "⧉"}</span>
      {failed ? t("copyFailed") : copied ? t("copied") : label}
    </button>
  );
}
