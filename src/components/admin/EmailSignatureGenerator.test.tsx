import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type Mock,
} from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { EmailSignatureGenerator } from "./EmailSignatureGenerator";

vi.mock("./ImageCropModal", () => ({
  ImageCropModal: ({
    onApply,
    onCancel,
  }: {
    onApply: (file: File) => void;
    onCancel: () => void;
  }) => (
    <div role="dialog" aria-label="Crop photo">
      <button
        type="button"
        onClick={() =>
          onApply(new File(["jpg"], "photo-cropped.jpg", { type: "image/jpeg" }))
        }
      >
        Apply crop
      </button>
      <button type="button" onClick={onCancel}>
        Cancel crop
      </button>
    </div>
  ),
}));
import {
  buildSignature,
  buildSignaturePlainText,
  SIGNATURE_STORAGE_KEY,
} from "@/lib/admin/email-signature";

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

function readBlob(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}

class FakeClipboardItem {
  constructor(public items: Record<string, Blob>) {}
}

function mockClipboard(
  overrides: Partial<Record<"write" | "writeText", Mock>> = {}
) {
  const clipboard = {
    write: vi.fn().mockResolvedValue(undefined),
    writeText: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: clipboard,
  });
  return clipboard;
}

describe("EmailSignatureGenerator", () => {
  beforeEach(() => {
    installMemoryLocalStorage();
    vi.stubGlobal("ClipboardItem", FakeClipboardItem);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("switches layout and updates the generated HTML and preview", async () => {
    const user = userEvent.setup();
    render(<EmailSignatureGenerator />);

    const pre = screen.getByTestId("signature-html");
    const iframe = screen.getByTitle("Email signature preview");
    expect(pre.textContent).toBe(buildSignature({ layout: "classic" }));

    await user.click(screen.getByRole("radio", { name: "Compact" }));
    expect(pre.textContent).toBe(buildSignature({ layout: "compact" }));
    expect(iframe.getAttribute("srcdoc")).toContain(
      buildSignature({ layout: "compact" })
    );
    expect(window.localStorage.getItem(SIGNATURE_STORAGE_KEY)).toContain(
      "compact"
    );
  });

  it("edits content and updates HTML, preview, and storage", async () => {
    const user = userEvent.setup();
    render(<EmailSignatureGenerator />);

    const name = screen.getByLabelText("Name");
    await user.clear(name);
    await user.type(name, "Gui Moretti");

    const pre = screen.getByTestId("signature-html");
    expect(pre.textContent).toContain(">Gui Moretti</div>");
    expect(
      screen.getByTitle("Email signature preview").getAttribute("srcdoc")
    ).toContain("Gui Moretti");
    expect(window.localStorage.getItem(SIGNATURE_STORAGE_KEY)).toContain(
      "Gui Moretti"
    );

    await user.click(screen.getByRole("button", { name: "Reset to defaults" }));
    expect(pre.textContent).toBe(buildSignature({ layout: "classic" }));
  });

  it("flags an invalid link and leaves it out of the HTML", async () => {
    const user = userEvent.setup();
    render(<EmailSignatureGenerator />);

    const site = screen.getByLabelText("Website link");
    await user.clear(site);
    await user.type(site, "http://insecure.example");

    expect(site).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText(/Use a full https:\/\/ link/)).toBeInTheDocument();
    expect(screen.getByTestId("signature-html").textContent).not.toContain(
      "insecure.example"
    );
  });

  it("shows only the fields used by the selected layout", async () => {
    const user = userEvent.setup();
    render(<EmailSignatureGenerator />);

    expect(screen.getByLabelText("Education")).toBeInTheDocument();
    expect(screen.getByLabelText("Research line")).toHaveValue(
      "Research interests: Software Product Management · Product Operations"
    );

    await user.click(screen.getByRole("radio", { name: "Compact" }));
    expect(screen.queryByLabelText("Education")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Research line")).toHaveValue(
      "Research: Software Product Management · Product Operations"
    );
  });

  it("crops and uploads a new photo through the admin action", async () => {
    const user = userEvent.setup();
    URL.createObjectURL = vi.fn(() => "blob:photo");
    URL.revokeObjectURL = vi.fn();
    const upload = vi.fn().mockResolvedValue({
      ok: true,
      message: "Photo updated.",
      uploadedAt: 123,
    });
    render(<EmailSignatureGenerator uploadPhotoAction={upload} />);

    await user.upload(
      screen.getByLabelText("Signature photo file"),
      new File(["x"], "me.jpg", { type: "image/jpeg" })
    );
    await user.click(screen.getByRole("button", { name: "Apply crop" }));

    await waitFor(() => expect(upload).toHaveBeenCalledTimes(1));
    const formData = upload.mock.calls[0][0] as FormData;
    expect((formData.get("file") as File).name).toBe("photo-cropped.jpg");
    expect(await screen.findByText("Photo updated.")).toBeInTheDocument();
    expect(
      screen.getByAltText("Current signature photo").getAttribute("src")
    ).toContain("?v=123");
  });

  it("rejects non-JPEG/PNG photos before cropping", async () => {
    const user = userEvent.setup({ applyAccept: false });
    const upload = vi.fn();
    render(<EmailSignatureGenerator uploadPhotoAction={upload} />);

    await user.upload(
      screen.getByLabelText("Signature photo file"),
      new File(["x"], "me.webp", { type: "image/webp" })
    );

    expect(screen.getByText("Choose a JPEG or PNG photo.")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(upload).not.toHaveBeenCalled();
  });

  it("shows the upload error from the server", async () => {
    const user = userEvent.setup();
    URL.createObjectURL = vi.fn(() => "blob:photo");
    URL.revokeObjectURL = vi.fn();
    const upload = vi
      .fn()
      .mockResolvedValue({ ok: false, error: "Photo upload failed: denied" });
    render(<EmailSignatureGenerator uploadPhotoAction={upload} />);

    await user.upload(
      screen.getByLabelText("Signature photo file"),
      new File(["x"], "me.png", { type: "image/png" })
    );
    await user.click(screen.getByRole("button", { name: "Apply crop" }));

    expect(
      await screen.findByText("Photo upload failed: denied")
    ).toBeInTheDocument();
  });

  it("restores the remembered layout", async () => {
    window.localStorage.setItem(
      SIGNATURE_STORAGE_KEY,
      JSON.stringify({ layout: "compact" })
    );
    render(<EmailSignatureGenerator />);
    await waitFor(() =>
      expect(screen.getByRole("radio", { name: "Compact" })).toHaveAttribute(
        "aria-checked",
        "true"
      )
    );
  });

  it("works when localStorage throws", () => {
    vi.spyOn(window.localStorage, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    render(<EmailSignatureGenerator />);
    expect(screen.getByRole("radio", { name: "Classic" })).toHaveAttribute(
      "aria-checked",
      "true"
    );
  });

  it("copies the formatted signature as text/html + text/plain", async () => {
    const user = userEvent.setup();
    render(<EmailSignatureGenerator />);
    const clipboard = mockClipboard();

    await user.click(
      screen.getByRole("button", { name: "Copy formatted signature" })
    );

    expect(clipboard.write).toHaveBeenCalledTimes(1);
    const [items] = clipboard.write.mock.calls[0] as [FakeClipboardItem[]];
    const html = await readBlob(items[0].items["text/html"]);
    const plain = await readBlob(items[0].items["text/plain"]);
    expect(html).toBe(buildSignature({ layout: "classic" }));
    expect(plain).toBe(buildSignaturePlainText({ layout: "classic" }));
    expect(await screen.findByText(/Signature copied/)).toBeInTheDocument();
  });

  it("falls back to selecting the preview when rich copy fails", async () => {
    const user = userEvent.setup();
    render(<EmailSignatureGenerator />);
    mockClipboard({ write: vi.fn().mockRejectedValue(new Error("denied")) });

    const iframe = screen.getByTitle(
      "Email signature preview"
    ) as HTMLIFrameElement;
    const doc = iframe.contentDocument!;
    doc.body.innerHTML = '<div id="signature">sig</div>';

    await user.click(
      screen.getByRole("button", { name: "Copy formatted signature" })
    );

    expect(await screen.findByText("Press Ctrl+C to copy.")).toBeInTheDocument();
    expect(iframe.contentWindow!.getSelection()!.toString()).toBe("sig");
  });

  it("copies the raw HTML", async () => {
    const user = userEvent.setup();
    render(<EmailSignatureGenerator />);
    const clipboard = mockClipboard();

    await user.click(screen.getByRole("button", { name: "Copy HTML" }));

    expect(clipboard.writeText).toHaveBeenCalledWith(
      screen.getByTestId("signature-html").textContent
    );
    expect(await screen.findByText("HTML copied.")).toBeInTheDocument();
  });

  it("shows an error when copying the HTML fails", async () => {
    const user = userEvent.setup();
    render(<EmailSignatureGenerator />);
    mockClipboard({ writeText: vi.fn().mockRejectedValue(new Error("no")) });

    await user.click(screen.getByRole("button", { name: "Copy HTML" }));

    expect(
      await screen.findByText(/Could not copy the HTML/)
    ).toBeInTheDocument();
  });
});
