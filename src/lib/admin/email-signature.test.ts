import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildPreviewDocument,
  buildSignature,
  buildSignaturePlainText,
  escapeHtml,
  parseSignatureLayout,
  DEFAULT_SIGNATURE_DATA,
  parseSignatureData,
  readSignatureState,
  resolveSignatureData,
  SIGNATURE_LAYOUTS,
  SIGNATURE_STORAGE_KEY,
  writeSignatureState,
} from "./email-signature";

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  const storage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(window, "localStorage", {
    value: storage,
    configurable: true,
    writable: true,
  });
}

const PHOTO = "https://www.guimoretti.tech/api/assets/signature/photo.jpg";
const ORCID_ICON = "https://www.guimoretti.tech/api/assets/signature/orcid-id.png";

const CLASSIC = `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;color:#444444;">
<tr>
<td style="padding-right:16px;vertical-align:middle;"><img src="${PHOTO}" width="92" height="92" alt="Guilherme Lima Moretti" style="display:block;width:92px;height:92px;border:0;border-radius:50%;"></td>
<td style="border-left:2px solid #2b3a4a;padding-left:16px;vertical-align:middle;">
<div style="font-size:17px;font-weight:bold;color:#2b3a4a;">Guilherme Lima Moretti</div>
<div>Research interests: Software Product Management · Product Operations</div>
<div>B.S. in Information Systems · Federal University of Ceará (UFC)</div>
<div style="padding-top:6px;"><a href="https://www.guimoretti.tech/en/research" style="color:#2b3a4a;text-decoration:none;font-weight:bold;">guimoretti.tech/en/research</a></div>
<div><a href="https://orcid.org/0009-0008-5660-810X" style="color:#555555;text-decoration:none;"><img src="${ORCID_ICON}" width="14" height="14" alt="ORCID" style="width:14px;height:14px;vertical-align:-3px;border:0;"> ORCID 0009-0008-5660-810X</a></div>
</td>
</tr>
</table>`;

const COMPACT = `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#555555;">
<tr>
<td style="padding-right:12px;vertical-align:middle;"><img src="${PHOTO}" width="60" height="60" alt="Guilherme Lima Moretti" style="display:block;width:60px;height:60px;border:0;border-radius:50%;"></td>
<td style="vertical-align:middle;">
<div style="font-size:15px;font-weight:bold;color:#222222;">Guilherme Lima Moretti</div>
<div>Research: Software Product Management · Product Operations</div>
<div><a href="https://www.guimoretti.tech/en/research" style="color:#2b3a4a;text-decoration:none;font-weight:bold;">guimoretti.tech/en/research</a> <span style="color:#2b3a4a;">&nbsp;|&nbsp;</span> <a href="https://orcid.org/0009-0008-5660-810X" style="color:#555555;text-decoration:none;"><img src="${ORCID_ICON}" width="13" height="13" alt="ORCID" style="width:13px;height:13px;vertical-align:-3px;border:0;"> ORCID 0009-0008-5660-810X</a></div>
</td>
</tr>
</table>`;

describe("buildSignature", () => {
  it("matches the approved Classic and Compact templates exactly", () => {
    expect(buildSignature({ layout: "classic" })).toBe(CLASSIC);
    expect(buildSignature({ layout: "compact" })).toBe(COMPACT);
  });

  it.each(SIGNATURE_LAYOUTS.map((l) => l.id))(
    "%s output follows email-client rules",
    (layout) => {
      const html = buildSignature({ layout });
      expect(html).not.toMatch(/class=/i);
      expect(html).not.toMatch(/<style/i);
      expect(html).not.toMatch(/flex|grid|var\(--/i);

      const urls = [...html.matchAll(/(?:src|href)="([^"]*)"/g)].map((m) => m[1]);
      expect(urls.length).toBeGreaterThan(0);
      for (const url of urls) expect(url).toMatch(/^https:\/\//);

      const imgs = html.match(/<img [^>]*>/g) ?? [];
      expect(imgs).toHaveLength(2);
      for (const img of imgs) {
        const width = img.match(/ width="(\d+)"/)?.[1];
        const height = img.match(/ height="(\d+)"/)?.[1];
        expect(width).toBeDefined();
        expect(height).toBeDefined();
        expect(img).toContain(`width:${width}px`);
        expect(img).toContain(`height:${height}px`);
        expect(img).toContain("border:0");
        expect(img).toMatch(/ alt="[^"]+"/);
      }
    }
  );
});

describe("escapeHtml", () => {
  it("escapes all five HTML-significant characters", () => {
    expect(escapeHtml(`<a href="x">Tom & 'Jerry'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;Tom &amp; &#39;Jerry&#39;&lt;/a&gt;"
    );
  });
});

describe("buildSignaturePlainText", () => {
  it("builds plain-text versions per layout", () => {
    expect(buildSignaturePlainText({ layout: "classic" })).toBe(
      [
        "Guilherme Lima Moretti",
        "Research interests: Software Product Management · Product Operations",
        "B.S. in Information Systems · Federal University of Ceará (UFC)",
        "https://www.guimoretti.tech/en/research",
        "ORCID: https://orcid.org/0009-0008-5660-810X",
      ].join("\n")
    );
    expect(buildSignaturePlainText({ layout: "compact" })).toBe(
      [
        "Guilherme Lima Moretti",
        "Research: Software Product Management · Product Operations",
        "https://www.guimoretti.tech/en/research | ORCID: https://orcid.org/0009-0008-5660-810X",
      ].join("\n")
    );
  });
});

describe("buildPreviewDocument", () => {
  it("embeds the signature verbatim inside the email mock", () => {
    const doc = buildPreviewDocument(CLASSIC);
    expect(doc).toContain(`<div id="signature">${CLASSIC}</div>`);
    expect(doc).toContain("Dear Professor,");
    expect(doc).toContain("Best regards,");
  });
});

describe("layout persistence", () => {
  beforeEach(() => {
    installMemoryLocalStorage();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("parses only known layouts", () => {
    expect(parseSignatureLayout("compact")).toBe("compact");
    expect(parseSignatureLayout("sober")).toBe("classic");
    expect(parseSignatureLayout(null)).toBe("classic");
  });

  it("round-trips layout and content through localStorage and falls back on bad data", () => {
    const data = { ...DEFAULT_SIGNATURE_DATA, name: "G. Moretti" };
    writeSignatureState({ layout: "compact", data });
    expect(readSignatureState()).toEqual({ layout: "compact", data });
    window.localStorage.setItem(SIGNATURE_STORAGE_KEY, "{not json");
    expect(readSignatureState()).toEqual({
      layout: "classic",
      data: DEFAULT_SIGNATURE_DATA,
    });
  });

  it("keeps only known string fields from stored content", () => {
    expect(
      parseSignatureData({ name: "X", accent: 42, evil: "<script>" })
    ).toEqual({ ...DEFAULT_SIGNATURE_DATA, name: "X" });
    expect(parseSignatureData(null)).toEqual(DEFAULT_SIGNATURE_DATA);
  });

  it("survives a throwing localStorage", () => {
    vi.spyOn(window.localStorage, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    expect(() =>
      writeSignatureState({ layout: "compact", data: DEFAULT_SIGNATURE_DATA })
    ).not.toThrow();
    expect(readSignatureState().layout).toBe("classic");
  });
});

describe("editable content", () => {
  it("uses edited text, links, and accent in both layouts", () => {
    const data = {
      ...DEFAULT_SIGNATURE_DATA,
      name: "Gui Moretti",
      researchClassic: "Research: Product Ops",
      siteUrl: "https://example.org/me",
      siteLabel: "example.org/me",
      accent: "#AA0000",
    };
    const classic = buildSignature({ layout: "classic", data });
    expect(classic).toContain(">Gui Moretti</div>");
    expect(classic).toContain('alt="Gui Moretti"');
    expect(classic).toContain("<div>Research: Product Ops</div>");
    expect(classic).toContain('href="https://example.org/me"');
    expect(classic).toContain("border-left:2px solid #aa0000");
    expect(buildSignature({ layout: "compact", data })).toContain(
      "color:#aa0000"
    );
  });

  it("escapes user-entered markup", () => {
    const html = buildSignature({
      layout: "classic",
      data: { ...DEFAULT_SIGNATURE_DATA, education: '<img src=x onerror="x">' },
    });
    expect(html).toContain(
      "<div>&lt;img src=x onerror=&quot;x&quot;&gt;</div>"
    );
    expect(html.match(/<img /g)).toHaveLength(2);
  });

  it("omits blank lines and links, keeping a clean compact row", () => {
    const data = {
      ...DEFAULT_SIGNATURE_DATA,
      education: "  ",
      orcidUrl: "",
    };
    const classic = buildSignature({ layout: "classic", data });
    expect(classic).not.toContain("Federal University");
    expect(classic).not.toContain("orcid");
    const compact = buildSignature({ layout: "compact", data });
    expect(compact).not.toContain("&nbsp;|&nbsp;");
    expect(compact).toContain("guimoretti.tech/en/research</a></div>");
    expect(buildSignaturePlainText({ layout: "compact", data })).toBe(
      [
        DEFAULT_SIGNATURE_DATA.name,
        DEFAULT_SIGNATURE_DATA.researchCompact,
        DEFAULT_SIGNATURE_DATA.siteUrl,
      ].join("\n")
    );
  });

  it("rejects non-https links and invalid colors with field errors", () => {
    const { data, errors } = resolveSignatureData({
      ...DEFAULT_SIGNATURE_DATA,
      siteUrl: "javascript:alert(1)",
      orcidUrl: "http://orcid.org/x",
      accent: "red",
      name: "   ",
    });
    expect(errors.siteUrl).toBeDefined();
    expect(errors.orcidUrl).toBeDefined();
    expect(errors.accent).toBeDefined();
    expect(data.siteUrl).toBe("");
    expect(data.orcidUrl).toBe("");
    expect(data.accent).toBe(DEFAULT_SIGNATURE_DATA.accent);
    expect(data.name).toBe(DEFAULT_SIGNATURE_DATA.name);
    const html = buildSignature({
      layout: "classic",
      data: { ...DEFAULT_SIGNATURE_DATA, siteUrl: "javascript:alert(1)" },
    });
    expect(html).not.toContain("javascript:");
  });
});
