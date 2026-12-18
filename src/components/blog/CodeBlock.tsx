"use client";

import { useState } from "react";
import { Highlight, themes } from "prism-react-renderer";

interface CodeBlockProps {
  code: string;
  language?: string;
  dark?: boolean;
  copyLabel?: string;
  copiedLabel?: string;
}

const LANGUAGE_ALIASES: Record<string, string> = {
  ts: "typescript",
  tsx: "tsx",
  js: "javascript",
  jsx: "jsx",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  py: "python",
  yml: "yaml",
  md: "markdown",
};

export function CodeBlock({
  code,
  language,
  dark = false,
  copyLabel = "Copy",
  copiedLabel = "Copied",
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const rawLang = (language ?? "").trim().toLowerCase();
  const normalizedLang = LANGUAGE_ALIASES[rawLang] ?? (rawLang || "text");
  const trimmedCode = code.replace(/\n$/, "");

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(trimmedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable in restricted browser context
    }
  };

  return (
    <div
      className={`my-7 max-w-full overflow-hidden rounded border ${
        dark
          ? "border-[#2c2c2c] bg-[#161616]"
          : "border-[#ddddda] bg-[#f4f4f0]"
      }`}
    >
      <div
        className={`flex items-center justify-between border-b px-3.5 py-1.5 font-mono text-[11.5px] ${
          dark
            ? "border-[#2c2c2c] bg-[#1f1f1f] text-[#8a8a8a]"
            : "border-[#ddddda] bg-[#eaeae4] text-[#666666]"
        }`}
      >
        <span>{normalizedLang}</span>
        <button
          type="button"
          onClick={handleCopy}
          className={`cursor-pointer border px-2 py-0.5 font-mono text-[11px] transition-colors ${
            dark
              ? "border-[#3a3a3a] text-[#d0d0d0] hover:border-[#5eead4] hover:text-[#5eead4]"
              : "border-[#cccccc] text-[#1a1a1a] hover:border-[#0f766e] hover:text-[#0f766e]"
          }`}
        >
          {copied ? copiedLabel : copyLabel}
        </button>
      </div>

      <Highlight
        theme={dark ? themes.vsDark : themes.github}
        code={trimmedCode}
        language={normalizedLang}
      >
        {({ className, style, tokens, getLineProps, getTokenProps }) => (
          <pre
            className={`${className} m-0 max-w-full overflow-x-auto p-4 font-mono text-[13.5px] leading-[1.65]`}
            style={{
              ...style,
              backgroundColor: "transparent",
            }}
          >
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                {line.map((token, key) => (
                  <span key={key} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
}
