"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAuthorizedAdminUser } from "@/lib/supabase/auth";
import {
  extractStorageObjectPath,
  toPublicAssetUrl,
} from "@/lib/supabase/assets";
import {
  getSafeImageExtension,
  sanitizeSafeUrl,
  validateUploadFile,
} from "@/lib/admin/form-helpers";
import { parseThumbnailFrameFromFormData } from "@/lib/admin/entry-payload";
import {
  buildBlogDraftPayload,
  type BlogSaveIntent,
} from "@/lib/admin/blog-studio";
import type { LocalizedString, RelatedLink } from "@/lib/content/types";

export type BlogSaveResult =
  | {
      ok: true;
      id: string;
      slug: string;
      published: boolean;
      imageUrl: string | null;
      message: string;
    }
  | { ok: false; error: string };

export type InlineImageUploadResult =
  | {
      ok: true;
      publicUrl: string;
      storageUrl: string;
    }
  | { ok: false; error: string };

export type BlogActionResult =
  | { ok: true; message: string }
  | { ok: false; error: string };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type AdminSupabaseClient = Awaited<
  ReturnType<typeof createSupabaseServerClient>
>;

async function requireAdminSupabase() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !isAuthorizedAdminUser(user)) {
    throw new Error("Unauthorized");
  }
  return supabase;
}

function revalidateAllPublic() {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
}

function collectEntryAssetPaths(
  imageUrl: unknown,
  metadata: unknown
): string[] {
  const paths = new Set<string>();
  const add = (candidate: unknown) => {
    if (typeof candidate !== "string") return;
    const p = extractStorageObjectPath(candidate);
    if (p) paths.add(p);
  };

  add(imageUrl);
  if (
    metadata &&
    typeof metadata === "object" &&
    "gallery_images" in metadata
  ) {
    const gallery = (metadata as { gallery_images?: unknown }).gallery_images;
    if (Array.isArray(gallery)) {
      for (const item of gallery) add(item);
    }
  }
  return Array.from(paths);
}

async function removeStoragePathsBestEffort(
  supabase: AdminSupabaseClient,
  paths: string[]
) {
  const unique = Array.from(new Set(paths.filter(Boolean)));
  if (unique.length === 0) return;
  try {
    await supabase.storage.from("site-assets").remove(unique);
  } catch {
    // Best-effort cleanup; DB state already committed or rolled back.
  }
}

function asLocalized(value: unknown): LocalizedString | undefined {
  if (!value || typeof value !== "object") return undefined;
  const obj = value as Record<string, unknown>;
  if (typeof obj.en !== "string") return undefined;
  const out: LocalizedString = { en: obj.en };
  if (typeof obj.pt === "string" && obj.pt) out.pt = obj.pt;
  if (typeof obj.es === "string" && obj.es) out.es = obj.es;
  return out;
}

export async function saveBlogPostAction(
  formData: FormData
): Promise<BlogSaveResult> {
  const supabase = await requireAdminSupabase();

  const id = String(formData.get("id") ?? "").trim();
  if (id && !UUID_RE.test(id)) {
    return { ok: false, error: "Invalid post ID." };
  }

  const rawIntent = String(formData.get("intent") ?? "draft").trim();
  const intent: BlogSaveIntent = rawIntent === "publish" ? "publish" : "draft";

  const removeImage = formData.get("remove_image") === "on";
  const currentImageUrl = removeImage
    ? null
    : sanitizeSafeUrl(String(formData.get("current_image_url") ?? "").trim());

  const trackedGalleryUrls = formData
    .getAll("gallery_url")
    .filter((v): v is string => typeof v === "string")
    .map((v) => sanitizeSafeUrl(v.trim()))
    .filter((v): v is string => Boolean(v));

  const coverFile = formData.get("image_file");
  const hasCoverFile = coverFile instanceof File && coverFile.size > 0;
  if (hasCoverFile) {
    const check = validateUploadFile(coverFile, "image");
    if (!check.ok) return { ok: false, error: check.error };
  }

  // Load existing row if editing so legacy localized fields and replaced assets are handled cleanly.
  let previousAssetPaths: string[] = [];
  let existingLocalized:
    | {
        title?: LocalizedString;
        summary?: LocalizedString;
        topic?: LocalizedString;
        body?: LocalizedString;
        relatedLinks?: RelatedLink[];
      }
    | undefined;
  let existingGalleryImages: string[] = [];

  if (id) {
    const { data: existingRow } = await supabase
      .from("entries")
      .select("image_url, title, summary, metadata")
      .eq("id", id)
      .eq("type", "note")
      .maybeSingle();

    if (existingRow) {
      previousAssetPaths = collectEntryAssetPaths(
        existingRow.image_url,
        existingRow.metadata
      );
      const meta =
        existingRow.metadata && typeof existingRow.metadata === "object"
          ? (existingRow.metadata as Record<string, unknown>)
          : {};

      existingLocalized = {
        title: asLocalized(existingRow.title),
        summary: asLocalized(existingRow.summary),
        topic: asLocalized(meta.topic),
        body: asLocalized(meta.body),
        relatedLinks: Array.isArray(meta.related_links)
          ? (meta.related_links as RelatedLink[])
          : undefined,
      };
      if (Array.isArray(meta.gallery_images)) {
        existingGalleryImages = meta.gallery_images.filter(
          (item): item is string => typeof item === "string" && item.length > 0
        );
      }
    }
  }

  const mergedGallery = Array.from(
    new Set([...existingGalleryImages, ...trackedGalleryUrls])
  );
  const thumbnailFrame = parseThumbnailFrameFromFormData(formData);

  const buildInput = {
    intent,
    title: String(formData.get("title") ?? ""),
    excerpt: String(formData.get("excerpt") ?? ""),
    topic: String(formData.get("topic") ?? ""),
    body: String(formData.get("body") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    date: String(formData.get("date") ?? ""),
    featured: formData.get("featured") === "on",
    showInNews: formData.get("show_in_news") === "on",
    aiAssisted: formData.get("ai_assisted") === "on",
    imageUrl: currentImageUrl,
    thumbnailFrame,
    galleryImages: mergedGallery,
    existingLocalized,
  };

  // Validate before uploading cover image to Storage.
  const preCheck = buildBlogDraftPayload(buildInput);
  if (!preCheck.ok) {
    return { ok: false, error: preCheck.error };
  }

  let finalImageUrl = currentImageUrl;
  const newlyUploadedPaths: string[] = [];

  if (hasCoverFile) {
    const ext = getSafeImageExtension(coverFile.type);
    const objectPath = `entries/blog-cover-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const bytes = new Uint8Array(await coverFile.arrayBuffer());

    const { error } = await supabase.storage
      .from("site-assets")
      .upload(objectPath, bytes, {
        contentType: coverFile.type,
        upsert: true,
      });

    if (error) {
      return {
        ok: false,
        error: `Cover upload failed: ${error.message}`,
      };
    }

    newlyUploadedPaths.push(objectPath);
    const { data } = supabase.storage
      .from("site-assets")
      .getPublicUrl(objectPath);
    finalImageUrl = data.publicUrl;
  }

  const built = buildBlogDraftPayload({
    ...buildInput,
    imageUrl: finalImageUrl,
    slug: preCheck.payload.slug,
  });

  if (!built.ok) {
    await removeStoragePathsBestEffort(supabase, newlyUploadedPaths);
    return { ok: false, error: built.error };
  }

  let savedId = id;

  if (id) {
    const { data, error } = await supabase
      .from("entries")
      .update(built.payload)
      .eq("id", id)
      .eq("type", "note")
      .select("id");

    if (error) {
      await removeStoragePathsBestEffort(supabase, newlyUploadedPaths);
      if (error.code === "23505") {
        return {
          ok: false,
          error:
            "That URL slug is already in use. Choose a different slug in Settings.",
        };
      }
      return { ok: false, error: error.message };
    }
    if (!data || data.length === 0) {
      await removeStoragePathsBestEffort(supabase, newlyUploadedPaths);
      return { ok: false, error: "Blog post not found." };
    }
  } else {
    const { data, error } = await supabase
      .from("entries")
      .insert(built.payload)
      .select("id")
      .single();

    if (error || !data) {
      await removeStoragePathsBestEffort(supabase, newlyUploadedPaths);
      if (error?.code === "23505") {
        return {
          ok: false,
          error:
            "That URL slug is already in use. Choose a different slug in Settings.",
        };
      }
      return { ok: false, error: error?.message ?? "Failed to create post." };
    }
    savedId = data.id;
  }

  if (previousAssetPaths.length > 0) {
    const retainedPaths = new Set(
      collectEntryAssetPaths(built.payload.image_url, built.payload.metadata)
    );
    const removedPaths = previousAssetPaths.filter(
      (p) => !retainedPaths.has(p)
    );
    await removeStoragePathsBestEffort(supabase, removedPaths);
  }

  revalidateAllPublic();

  return {
    ok: true,
    id: savedId,
    slug: built.payload.slug,
    published: built.payload.published,
    imageUrl: finalImageUrl,
    message: built.payload.published
      ? "Article published."
      : "Draft saved.",
  };
}

export async function uploadBlogInlineImageAction(
  formData: FormData
): Promise<InlineImageUploadResult> {
  const supabase = await requireAdminSupabase();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Please select an image file to upload." };
  }

  const check = validateUploadFile(file, "image");
  if (!check.ok) {
    return { ok: false, error: check.error };
  }

  const ext = getSafeImageExtension(file.type);
  const objectPath = `entries/blog-inline-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const bytes = new Uint8Array(await file.arrayBuffer());

  const { error } = await supabase.storage
    .from("site-assets")
    .upload(objectPath, bytes, {
      contentType: file.type,
      upsert: true,
    });

  if (error) {
    return { ok: false, error: `Image upload failed: ${error.message}` };
  }

  const { data } = supabase.storage
    .from("site-assets")
    .getPublicUrl(objectPath);

  const publicUrl = toPublicAssetUrl(data.publicUrl) ?? `/api/assets/${objectPath}`;
  return {
    ok: true,
    publicUrl,
    storageUrl: data.publicUrl,
  };
}

export async function setBlogPublishedAction(
  id: string,
  published: boolean
): Promise<BlogActionResult> {
  if (!UUID_RE.test(id)) {
    return { ok: false, error: "Invalid post ID." };
  }

  const supabase = await requireAdminSupabase();
  const { data, error } = await supabase
    .from("entries")
    .update({ published })
    .eq("id", id)
    .eq("type", "note")
    .select("id");

  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) {
    return { ok: false, error: "Blog post not found." };
  }

  revalidateAllPublic();
  return {
    ok: true,
    message: published ? "Post published." : "Post moved to drafts.",
  };
}

export async function deleteBlogPostAction(
  id: string
): Promise<BlogActionResult> {
  if (!UUID_RE.test(id)) {
    return { ok: false, error: "Invalid post ID." };
  }

  const supabase = await requireAdminSupabase();
  const { data: existingRow } = await supabase
    .from("entries")
    .select("image_url, metadata")
    .eq("id", id)
    .eq("type", "note")
    .maybeSingle();

  const { data, error } = await supabase
    .from("entries")
    .delete()
    .eq("id", id)
    .eq("type", "note")
    .select("id");

  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) {
    return { ok: false, error: "Blog post not found." };
  }

  if (existingRow) {
    const paths = collectEntryAssetPaths(
      existingRow.image_url,
      existingRow.metadata
    );
    await removeStoragePathsBestEffort(supabase, paths);
  }

  revalidateAllPublic();
  return { ok: true, message: "Blog post deleted." };
}
