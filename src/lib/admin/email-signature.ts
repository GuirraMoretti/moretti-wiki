/**
 * Email signature generator (Story 22).
 *
 * Pure builders shared by the admin preview and both copy actions, so the
 * rendered, copied, and displayed HTML are always the exact same string.
 * The output follows email-client rules: table layout, inline styles only,
 * absolute URLs, and explicit image dimensions.
 */

export const SIGNATURE_ASSET_BASE =
  "https://www.guimoretti.tech/api/assets/signature";
export const SIGNATURE_PHOTO_URL = `${SIGNATURE_ASSET_BASE}/photo.jpg`;
export const SIGNATURE_ORCID_ICON_URL = `${SIGNATURE_ASSET_BASE}/orcid-id.png`;
export const SIGNATURE_ACCENT = "#2b3a4a";

/** Bucket-relative Storage path of the one public signature photo (also the site icon). */
export const SIGNATURE_PHOTO_OBJECT_PATH = "signature/photo.jpg";
/** Own-domain path for showing the current photo inside the admin. */
export const SIGNATURE_PHOTO_ADMIN_PATH = `/api/assets/${SIGNATURE_PHOTO_OBJECT_PATH}`;
/** JPEG and PNG render in every major email client. */
export const SIGNATURE_PHOTO_ALLOWED_TYPES = new Set(["image/jpeg", "image/png"]);

/** Fields shown in the editor for each layout (Compact has no education line). */
export const SIGNATURE_LAYOUT_FIELDS = {
  classic: [
    "name",
    "researchClassic",
    "education",
    "siteUrl",
    "siteLabel",
    "orcidUrl",
    "orcidLabel",
  ],
  compact: [
    "name",
    "researchCompact",
    "siteUrl",
    "siteLabel",
    "orcidUrl",
    "orcidLabel",
  ],
} as const;

/** Editable signature content. Blank optional lines are omitted from the output. */
export interface SignatureData {
  name: string;
  researchClassic: string;
  researchCompact: string;
  education: string;
  siteUrl: string;
  siteLabel: string;
  orcidUrl: string;
  orcidLabel: string;
  accent: string;
}

export type SignatureField = keyof SignatureData;

export const DEFAULT_SIGNATURE_DATA: SignatureData = {
  name: "Guilherme Lima Moretti",
  researchClassic:
    "Research interests: Software Product Management · Product Operations",
  researchCompact: "Research: Software Product Management · Product Operations",
  education: "B.S. in Information Systems · Federal University of Ceará (UFC)",
  siteUrl: "https://www.guimoretti.tech/en/research",
  siteLabel: "guimoretti.tech/en/research",
  orcidUrl: "https://orcid.org/0009-0008-5660-810X",
  orcidLabel: "ORCID 0009-0008-5660-810X",
  accent: SIGNATURE_ACCENT,
};

export const SIGNATURE_FIELD_MAX_LENGTH = 200;
const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;

export const SIGNATURE_LAYOUTS = [
  { id: "classic", label: "Classic" },
  { id: "compact", label: "Compact" },
] as const;

export type SignatureLayout = (typeof SIGNATURE_LAYOUTS)[number]["id"];

export const DEFAULT_SIGNATURE_LAYOUT: SignatureLayout = "classic";
export const SIGNATURE_STORAGE_KEY = "signature-generator:v1";

export interface SignatureOptions {
  layout: SignatureLayout;
  data?: SignatureData;
}

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

/** Returns the normalized URL only when it is an absolute https: URL. */
export function toHttpsUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

export type SignatureFieldErrors = Partial<Record<SignatureField, string>>;

/**
 * Turns user-edited data into safe values for the templates: trims text,
 * drops non-https links (the field is reported as invalid and omitted),
 * falls back to the default accent and name when they are invalid or blank.
 */
export function resolveSignatureData(draft: SignatureData): {
  data: SignatureData;
  errors: SignatureFieldErrors;
} {
  const errors: SignatureFieldErrors = {};
  const text = (value: string) =>
    value.trim().slice(0, SIGNATURE_FIELD_MAX_LENGTH);

  const url = (field: "siteUrl" | "orcidUrl") => {
    const value = draft[field].trim();
    if (!value) return "";
    const safe = toHttpsUrl(value);
    if (!safe) {
      errors[field] = "Use a full https:// link. This link is hidden until fixed.";
      return "";
    }
    return safe;
  };

  const accent = draft.accent.trim();
  if (!HEX_COLOR_RE.test(accent)) {
    errors.accent = "Use a hex color like #2b3a4a.";
  }

  return {
    data: {
      name: text(draft.name) || DEFAULT_SIGNATURE_DATA.name,
      researchClassic: text(draft.researchClassic),
      researchCompact: text(draft.researchCompact),
      education: text(draft.education),
      siteUrl: url("siteUrl"),
      siteLabel: text(draft.siteLabel),
      orcidUrl: url("orcidUrl"),
      orcidLabel: text(draft.orcidLabel),
      accent: HEX_COLOR_RE.test(accent)
        ? accent.toLowerCase()
        : DEFAULT_SIGNATURE_DATA.accent,
    },
    errors,
  };
}

function siteLink(d: SignatureData, a: string): string | null {
  if (!d.siteUrl) return null;
  const label = d.siteLabel || d.siteUrl;
  return `<a href="${escapeHtml(d.siteUrl)}" style="color:${a};text-decoration:none;font-weight:bold;">${escapeHtml(label)}</a>`;
}

function orcidLink(d: SignatureData, iconSize: number): string | null {
  if (!d.orcidUrl) return null;
  const label = d.orcidLabel || d.orcidUrl;
  return `<a href="${escapeHtml(d.orcidUrl)}" style="color:#555555;text-decoration:none;"><img src="${escapeHtml(SIGNATURE_ORCID_ICON_URL)}" width="${iconSize}" height="${iconSize}" alt="ORCID" style="width:${iconSize}px;height:${iconSize}px;vertical-align:-3px;border:0;"> ${escapeHtml(label)}</a>`;
}

function buildClassic(d: SignatureData): string {
  const a = escapeHtml(d.accent);
  const site = siteLink(d, a);
  const orcid = orcidLink(d, 14);
  return [
    '<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;color:#444444;">',
    "<tr>",
    `<td style="padding-right:16px;vertical-align:middle;"><img src="${escapeHtml(SIGNATURE_PHOTO_URL)}" width="92" height="92" alt="${escapeHtml(d.name)}" style="display:block;width:92px;height:92px;border:0;border-radius:50%;"></td>`,
    `<td style="border-left:2px solid ${a};padding-left:16px;vertical-align:middle;">`,
    `<div style="font-size:17px;font-weight:bold;color:${a};">${escapeHtml(d.name)}</div>`,
    d.researchClassic ? `<div>${escapeHtml(d.researchClassic)}</div>` : null,
    d.education ? `<div>${escapeHtml(d.education)}</div>` : null,
    site ? `<div style="padding-top:6px;">${site}</div>` : null,
    orcid ? `<div>${orcid}</div>` : null,
    "</td>",
    "</tr>",
    "</table>",
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}

function buildCompact(d: SignatureData): string {
  const a = escapeHtml(d.accent);
  const links = [siteLink(d, a), orcidLink(d, 13)].filter(
    (link): link is string => link !== null
  );
  return [
    '<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#555555;">',
    "<tr>",
    `<td style="padding-right:12px;vertical-align:middle;"><img src="${escapeHtml(SIGNATURE_PHOTO_URL)}" width="60" height="60" alt="${escapeHtml(d.name)}" style="display:block;width:60px;height:60px;border:0;border-radius:50%;"></td>`,
    '<td style="vertical-align:middle;">',
    `<div style="font-size:15px;font-weight:bold;color:#222222;">${escapeHtml(d.name)}</div>`,
    d.researchCompact ? `<div>${escapeHtml(d.researchCompact)}</div>` : null,
    links.length
      ? `<div>${links.join(` <span style="color:${a};">&nbsp;|&nbsp;</span> `)}</div>`
      : null,
    "</td>",
    "</tr>",
    "</table>",
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}

export function buildSignature({ layout, data }: SignatureOptions): string {
  const d = resolveSignatureData(data ?? DEFAULT_SIGNATURE_DATA).data;
  return layout === "compact" ? buildCompact(d) : buildClassic(d);
}

export function buildSignaturePlainText({
  layout,
  data,
}: SignatureOptions): string {
  const d = resolveSignatureData(data ?? DEFAULT_SIGNATURE_DATA).data;
  const orcid = d.orcidUrl ? `ORCID: ${d.orcidUrl}` : "";
  const lines =
    layout === "compact"
      ? [d.name, d.researchCompact, [d.siteUrl, orcid].filter(Boolean).join(" | ")]
      : [d.name, d.researchClassic, d.education, d.siteUrl, orcid];
  return lines.filter(Boolean).join("\n");
}

/** Wraps the signature in a minimal, white inbox-style email mock. */
export function buildPreviewDocument(
  signatureHtml: string,
  senderName: string = DEFAULT_SIGNATURE_DATA.name
): string {
  return [
    "<!DOCTYPE html>",
    '<html><head><meta charset="utf-8"></head>',
    '<body style="margin:0;padding:20px;background:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#222222;">',
    '<div style="border-bottom:1px solid #e8e8e8;padding-bottom:10px;margin-bottom:16px;font-size:13px;color:#555555;">',
    `<div><strong style="color:#222222;">From:</strong> ${escapeHtml(senderName)} &lt;…@alu.ufc.br&gt;</div>`,
    '<div><strong style="color:#222222;">Subject:</strong> Research inquiry</div>',
    "</div>",
    "<p style=\"margin:0 0 12px;\">Dear Professor,</p>",
    '<p style="margin:0 0 12px;">…</p>',
    '<p style="margin:0 0 16px;">Best regards,</p>',
    `<div id="signature">${signatureHtml}</div>`,
    "</body></html>",
  ].join("\n");
}

export function parseSignatureLayout(raw: unknown): SignatureLayout {
  return SIGNATURE_LAYOUTS.some((l) => l.id === raw)
    ? (raw as SignatureLayout)
    : DEFAULT_SIGNATURE_LAYOUT;
}

/** Accepts only known string fields; anything else keeps its default. */
export function parseSignatureData(raw: unknown): SignatureData {
  const result: SignatureData = { ...DEFAULT_SIGNATURE_DATA };
  if (!raw || typeof raw !== "object") return result;
  const record = raw as Record<string, unknown>;
  for (const key of Object.keys(DEFAULT_SIGNATURE_DATA) as SignatureField[]) {
    const value = record[key];
    if (typeof value === "string") {
      result[key] = value.slice(0, SIGNATURE_FIELD_MAX_LENGTH);
    }
  }
  return result;
}

export interface StoredSignatureState {
  layout: SignatureLayout;
  data: SignatureData;
}

export function readSignatureState(): StoredSignatureState {
  const fallback = {
    layout: DEFAULT_SIGNATURE_LAYOUT,
    data: { ...DEFAULT_SIGNATURE_DATA },
  };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(SIGNATURE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as {
      layout?: unknown;
      data?: unknown;
    } | null;
    return {
      layout: parseSignatureLayout(parsed?.layout),
      data: parseSignatureData(parsed?.data),
    };
  } catch {
    return fallback;
  }
}

export function writeSignatureState(state: StoredSignatureState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SIGNATURE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or private-mode errors: remembering is a convenience.
  }
}
