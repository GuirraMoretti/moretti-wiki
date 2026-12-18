import { describe, expect, it, beforeEach } from "vitest";
import {
  applyMarkdownAction,
  buildBlogDraftPayload,
  clearLocalDraft,
  countWords,
  readLocalDraft,
  writeLocalDraft,
} from "./blog-studio";

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? (store.get(key) ?? null) : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(window, "localStorage", {
    value: storage,
    configurable: true,
    writable: true,
  });
}

describe("blog-studio pure helpers", () => {
  beforeEach(() => {
    installMemoryLocalStorage();
  });

  it("wraps selected text with bold, italic, and inline code syntax", () => {
    const bold = applyMarkdownAction("hello world", 6, 11, "bold");
    expect(bold.nextText).toBe("hello **world**");
    expect(bold.nextSelectionStart).toBe(8);
    expect(bold.nextSelectionEnd).toBe(13);

    const italic = applyMarkdownAction("hello", 0, 5, "italic");
    expect(italic.nextText).toBe("*hello*");

    const code = applyMarkdownAction("run npm", 4, 7, "inlineCode");
    expect(code.nextText).toBe("run `npm`");
  });

  it("inserts headings, quotes, lists, code blocks, links, and uploaded images cleanly", () => {
    const h2 = applyMarkdownAction("Intro paragraph", 15, 15, "h2");
    expect(h2.nextText).toBe("Intro paragraph\n\n## Section heading");

    const quote = applyMarkdownAction("Line A\nLine B", 0, 13, "quote");
    expect(quote.nextText).toBe("> Line A\n> Line B");

    const list = applyMarkdownAction("One\nTwo", 0, 7, "list");
    expect(list.nextText).toBe("- One\n- Two");

    const codeBlock = applyMarkdownAction("const x = 1;", 0, 12, "codeBlock");
    expect(codeBlock.nextText).toBe("```ts\nconst x = 1;\n```");

    const link = applyMarkdownAction("Read docs", 5, 9, "link", {
      url: "https://example.com",
    });
    expect(link.nextText).toBe("Read [docs](https://example.com)");

    const img = applyMarkdownAction("Before", 6, 6, "image", {
      alt: "Architecture diagram",
      url: "/api/assets/blog/inline/arch.png",
    });
    expect(img.nextText).toBe(
      "Before\n\n![Architecture diagram](/api/assets/blog/inline/arch.png)\n"
    );
  });

  it("counts words accurately across Markdown syntax", () => {
    const md = `
## Building Reliable Agents

This is **bold** and [a link](https://example.com) with ![caption](/api/assets/x.png).

\`\`\`ts
const a = 1;
\`\`\`
`;
    expect(countWords(md)).toBe(15);
    expect(countWords("   ")).toBe(0);
  });

  it("allows quick draft saving with blank title/body and defaults cleanly", () => {
    const res = buildBlogDraftPayload({
      intent: "draft",
      title: "   ",
      excerpt: "",
      topic: "",
      body: "",
      slug: "",
      date: "2026-12",
      featured: false,
      showInNews: false,
      imageUrl: null,
      randomSuffix: "abc12",
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.payload.type).toBe("note");
    expect(res.payload.published).toBe(false);
    expect(res.payload.title).toEqual({ en: "Untitled Draft" });
    expect(res.payload.slug).toBe("draft-abc12");
    expect(res.payload.metadata.topic).toEqual({ en: "Writing" });
  });

  it("requires title and body when publishing, and preserves legacy non-en localized keys", () => {
    const missingBody = buildBlogDraftPayload({
      intent: "publish",
      title: "My Essay",
      excerpt: "",
      topic: "AI",
      body: "   ",
      slug: "",
      date: "2026-12",
      featured: true,
      showInNews: true,
      imageUrl: null,
    });
    expect(missingBody.ok).toBe(false);

    const valid = buildBlogDraftPayload({
      intent: "publish",
      title: "My Essay",
      excerpt: "Short lead",
      topic: "AI",
      body: "## Section\n\nHello world",
      slug: "",
      date: "2026-12",
      featured: true,
      showInNews: true,
      imageUrl: "/api/assets/entries/cover.png",
      galleryImages: ["/api/assets/blog/inline/photo.png"],
      existingLocalized: {
        title: { en: "Old", pt: "Meu Ensaio" },
        summary: { en: "Old", pt: "Resumo" },
      },
    });
    expect(valid.ok).toBe(true);
    if (!valid.ok) return;
    expect(valid.payload.published).toBe(true);
    expect(valid.payload.slug).toBe("my-essay");
    expect(valid.payload.title).toEqual({ en: "My Essay", pt: "Meu Ensaio" });
    expect(valid.payload.summary).toEqual({ en: "Short lead", pt: "Resumo" });
    expect(valid.payload.metadata.gallery_images).toEqual([
      "/api/assets/blog/inline/photo.png",
    ]);
  });

  it("round-trips and clears localStorage draft snapshots safely", () => {
    const snap = {
      title: "Offline Idea",
      excerpt: "Quick thought",
      topic: "Product",
      body: "Captured on the subway",
      slug: "offline-idea",
      date: "2026-12",
      featured: false,
      showInNews: false,
      savedAt: 1700000000000,
    };
    writeLocalDraft("post-123", snap);
    expect(readLocalDraft("post-123")).toEqual(snap);

    clearLocalDraft("post-123");
    expect(readLocalDraft("post-123")).toBeNull();
  });
});
