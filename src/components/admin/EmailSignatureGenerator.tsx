"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
} from "react";
import type { SignaturePhotoUploadResult } from "@/app/admin/(protected)/signature-actions";
import { ImageCropModal } from "./ImageCropModal";
import {
  buildPreviewDocument,
  buildSignature,
  buildSignaturePlainText,
  DEFAULT_SIGNATURE_DATA,
  DEFAULT_SIGNATURE_LAYOUT,
  readSignatureState,
  resolveSignatureData,
  SIGNATURE_FIELD_MAX_LENGTH,
  SIGNATURE_LAYOUT_FIELDS,
  SIGNATURE_LAYOUTS,
  SIGNATURE_PHOTO_ADMIN_PATH,
  SIGNATURE_PHOTO_ALLOWED_TYPES,
  writeSignatureState,
  type SignatureData,
  type SignatureField,
  type SignatureLayout,
} from "@/lib/admin/email-signature";

type Status = { kind: "ok" | "error" | "hint"; text: string } | null;

const PREVIEW_HEIGHT: Record<SignatureLayout, number> = {
  classic: 360,
  compact: 320,
};

const TEXT_FIELDS: {
  field: Exclude<SignatureField, "accent">;
  label: string;
  type?: "url";
}[] = [
  { field: "name", label: "Name" },
  { field: "researchClassic", label: "Research line" },
  { field: "researchCompact", label: "Research line" },
  { field: "education", label: "Education" },
  { field: "siteUrl", label: "Website link", type: "url" },
  { field: "siteLabel", label: "Website text" },
  { field: "orcidUrl", label: "ORCID link", type: "url" },
  { field: "orcidLabel", label: "ORCID text" },
];

interface EmailSignatureGeneratorProps {
  uploadPhotoAction?: (formData: FormData) => Promise<SignaturePhotoUploadResult>;
}

export function EmailSignatureGenerator({
  uploadPhotoAction,
}: EmailSignatureGeneratorProps = {}) {
  const [layout, setLayout] = useState<SignatureLayout>(
    DEFAULT_SIGNATURE_LAYOUT
  );
  const [draft, setDraft] = useState<SignatureData>(DEFAULT_SIGNATURE_DATA);
  const [status, setStatus] = useState<Status>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [cropSource, setCropSource] = useState<{
    url: string;
    name: string;
  } | null>(null);
  const [photoVersion, setPhotoVersion] = useState(0);
  const [isUploading, startUpload] = useTransition();

  useEffect(() => {
    const stored = readSignatureState();
    setLayout(stored.layout);
    setDraft(stored.data);
  }, []);

  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(null), 4000);
    return () => window.clearTimeout(timer);
  }, [status]);

  const { data, errors } = useMemo(() => resolveSignatureData(draft), [draft]);
  const html = useMemo(
    () => buildSignature({ layout, data: draft }),
    [layout, draft]
  );
  const plain = useMemo(
    () => buildSignaturePlainText({ layout, data: draft }),
    [layout, draft]
  );
  const previewDoc = useMemo(
    () => buildPreviewDocument(html, data.name),
    [html, data.name]
  );
  const isCustomized = (
    Object.keys(DEFAULT_SIGNATURE_DATA) as SignatureField[]
  ).some((key) => draft[key] !== DEFAULT_SIGNATURE_DATA[key]);

  const visibleFields = TEXT_FIELDS.filter(({ field }) =>
    (SIGNATURE_LAYOUT_FIELDS[layout] as readonly SignatureField[]).includes(
      field
    )
  );

  useEffect(() => {
    return () => {
      if (cropSource) URL.revokeObjectURL(cropSource.url);
    };
  }, [cropSource]);

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!SIGNATURE_PHOTO_ALLOWED_TYPES.has(file.type.toLowerCase())) {
      setStatus({ kind: "error", text: "Choose a JPEG or PNG photo." });
      return;
    }
    setCropSource({ url: URL.createObjectURL(file), name: file.name });
  }

  function uploadCroppedPhoto(file: File) {
    setCropSource(null);
    if (!uploadPhotoAction) return;
    const formData = new FormData();
    formData.append("file", file);
    startUpload(async () => {
      try {
        const result = await uploadPhotoAction(formData);
        if (result.ok) {
          setPhotoVersion(result.uploadedAt);
          setStatus({ kind: "ok", text: result.message });
        } else {
          setStatus({ kind: "error", text: result.error });
        }
      } catch {
        setStatus({ kind: "error", text: "Photo upload failed. Try again." });
      }
    });
  }

  function chooseLayout(next: SignatureLayout) {
    setLayout(next);
    writeSignatureState({ layout: next, data: draft });
  }

  function updateField(field: SignatureField, value: string) {
    const next = { ...draft, [field]: value };
    setDraft(next);
    writeSignatureState({ layout, data: next });
  }

  function resetContent() {
    setDraft(DEFAULT_SIGNATURE_DATA);
    writeSignatureState({ layout, data: DEFAULT_SIGNATURE_DATA });
    setStatus({ kind: "ok", text: "Content reset to defaults." });
  }

  function selectPreviewSignature(): boolean {
    const frame = iframeRef.current;
    const doc = frame?.contentDocument;
    const target = doc?.getElementById("signature");
    const selection = frame?.contentWindow?.getSelection();
    if (!doc || !target || !selection) return false;
    frame?.focus();
    const range = doc.createRange();
    range.selectNodeContents(target);
    selection.removeAllRanges();
    selection.addRange(range);
    return true;
  }

  async function copyFormatted() {
    try {
      if (
        typeof window.ClipboardItem === "undefined" ||
        !navigator.clipboard?.write
      ) {
        throw new Error("Rich clipboard unavailable");
      }
      await navigator.clipboard.write([
        new window.ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([plain], { type: "text/plain" }),
        }),
      ]);
      setStatus({ kind: "ok", text: "Signature copied. Paste it into Gmail." });
    } catch {
      const selected = selectPreviewSignature();
      setStatus(
        selected
          ? { kind: "hint", text: "Press Ctrl+C to copy." }
          : { kind: "error", text: "Could not copy. Select the preview manually." }
      );
    }
  }

  async function copyHtml() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable");
      }
      await navigator.clipboard.writeText(html);
      setStatus({ kind: "ok", text: "HTML copied." });
    } catch {
      setStatus({
        kind: "error",
        text: "Could not copy the HTML. Select it in the box below.",
      });
    }
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--color-heading)]">
          Email Signature
        </h1>
        <p className="text-sm text-[var(--color-muted)]">
          Generate the Gmail signature for your @alu.ufc.br account.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-6">
          <section className="space-y-2">
            <h2
              id="signature-layout-label"
              className="text-sm font-bold text-[var(--color-heading)]"
            >
              Layout
            </h2>
            <div
              role="radiogroup"
              aria-labelledby="signature-layout-label"
              className="flex border border-[#e8e8e8] bg-white"
            >
              {SIGNATURE_LAYOUTS.map((option) => {
                const active = option.id === layout;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => chooseLayout(option.id)}
                    className={`min-h-[44px] flex-1 px-4 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-[var(--color-primary)] text-white"
                        : "text-[var(--color-text)] hover:bg-[var(--color-surface)]"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[var(--color-heading)]">
              Photo
            </h2>
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- own-domain proxied asset with cache-busting query */}
              <img
                src={`${SIGNATURE_PHOTO_ADMIN_PATH}${photoVersion ? `?v=${photoVersion}` : ""}`}
                alt="Current signature photo"
                width={64}
                height={64}
                className="h-16 w-16 shrink-0 rounded-full border border-[#e8e8e8] bg-white object-cover"
              />
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={!uploadPhotoAction || isUploading}
                  className="min-h-[40px] border border-[var(--color-primary)] bg-white px-3 text-sm font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary-tint)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isUploading ? "Uploading…" : "Upload new photo"}
                </button>
                <p className="text-xs text-[var(--color-muted)]">
                  JPEG or PNG, cropped square. Also used as the site icon.
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                onChange={choosePhoto}
                className="hidden"
                aria-label="Signature photo file"
              />
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
              <button
                type="button"
                onClick={copyFormatted}
                className="min-h-[44px] bg-[var(--color-primary)] px-4 text-sm font-bold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
              >
                Copy formatted signature
              </button>
              <button
                type="button"
                onClick={copyHtml}
                className="min-h-[44px] border border-[var(--color-primary)] bg-white px-4 text-sm font-bold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary-tint)]"
              >
                Copy HTML
              </button>
            </div>
            <p
              aria-live="polite"
              className={`min-h-[20px] text-sm ${
                status?.kind === "error"
                  ? "text-red-700"
                  : status?.kind === "hint"
                    ? "font-semibold text-[var(--color-heading)]"
                    : "text-[var(--color-primary)]"
              }`}
            >
              {status?.text ?? ""}
            </p>
          </section>

          <section className="space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm font-bold text-[var(--color-heading)]">
                Content
              </h2>
              <button
                type="button"
                onClick={resetContent}
                disabled={!isCustomized}
                className="text-xs font-semibold text-[var(--color-primary)] underline-offset-2 hover:underline disabled:cursor-default disabled:text-[var(--color-muted)] disabled:no-underline"
              >
                Reset to defaults
              </button>
            </div>
            <p className="text-xs text-[var(--color-muted)]">
              Saved in this browser only. Leave a line blank to hide it.
            </p>
            {visibleFields.map(({ field, label, type }) => {
              const id = `signature-${field}`;
              const error = errors[field];
              return (
                <div key={field} className="space-y-1">
                  <label
                    htmlFor={id}
                    className="block text-xs font-semibold text-[var(--color-heading)]"
                  >
                    {label}
                  </label>
                  <input
                    id={id}
                    type={type === "url" ? "url" : "text"}
                    inputMode={type === "url" ? "url" : undefined}
                    value={draft[field]}
                    maxLength={SIGNATURE_FIELD_MAX_LENGTH}
                    onChange={(event) => updateField(field, event.target.value)}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className={`w-full border bg-white px-3 py-2 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none ${
                      error ? "border-red-400" : "border-[#e8e8e8]"
                    }`}
                  />
                  {error ? (
                    <p id={`${id}-error`} className="text-xs text-red-700">
                      {error}
                    </p>
                  ) : null}
                </div>
              );
            })}
            <div className="space-y-1">
              <label
                htmlFor="signature-accent"
                className="block text-xs font-semibold text-[var(--color-heading)]"
              >
                Accent color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Accent color picker"
                  value={data.accent}
                  onChange={(event) => updateField("accent", event.target.value)}
                  className="h-9 w-12 cursor-pointer border border-[#e8e8e8] bg-white p-0.5"
                />
                <input
                  id="signature-accent"
                  type="text"
                  value={draft.accent}
                  maxLength={7}
                  onChange={(event) => updateField("accent", event.target.value)}
                  aria-invalid={errors.accent ? true : undefined}
                  aria-describedby={
                    errors.accent ? "signature-accent-error" : undefined
                  }
                  className={`w-28 border bg-white px-3 py-2 font-mono text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none ${
                    errors.accent ? "border-red-400" : "border-[#e8e8e8]"
                  }`}
                />
              </div>
              {errors.accent ? (
                <p id="signature-accent-error" className="text-xs text-red-700">
                  {errors.accent}
                </p>
              ) : null}
            </div>
          </section>

        </div>

        <div className="min-w-0 space-y-6 lg:sticky lg:top-6 lg:self-start">
          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[var(--color-heading)]">
              Preview
            </h2>
            <div className="border border-[#e8e8e8] bg-white">
              <iframe
                key={photoVersion}
                ref={iframeRef}
                title="Email signature preview"
                sandbox="allow-same-origin"
                srcDoc={previewDoc}
                className="block w-full"
                style={{ height: PREVIEW_HEIGHT[layout], border: 0 }}
              />
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[var(--color-heading)]">
              Generated HTML
            </h2>
            <pre
              data-testid="signature-html"
              className="max-h-80 overflow-auto whitespace-pre-wrap break-all border border-[#e8e8e8] bg-[var(--color-surface)] p-4 font-mono text-xs text-[var(--color-text)]"
            >
              {html}
            </pre>
          </section>
        </div>
      </div>
      {cropSource ? (
        <ImageCropModal
          imageSrc={cropSource.url}
          fileName={cropSource.name}
          aspectWidth={1}
          aspectHeight={1}
          roundedPreview
          onCancel={() => setCropSource(null)}
          onApply={uploadCroppedPhoto}
        />
      ) : null}
    </div>
  );
}
