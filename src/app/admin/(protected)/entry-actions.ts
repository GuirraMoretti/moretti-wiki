"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAuthorizedAdminUser } from "@/lib/supabase/auth";
import { extractStorageObjectPath } from "@/lib/supabase/assets";
import {
  getSafeImageExtension,
  sanitizeSafeUrl,
  validateUploadFile,
} from "@/lib/admin/form-helpers";
import { buildEntryPayload } from "@/lib/admin/entry-payload";

export type EntryActionResult =
  | { ok: true; message: string }
  | { ok: false; error: string };

const MAX_REORDER_IDS = 200;
const MAX_GALLERY_FILES = 20;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type AdminSupabaseClient = Awaited<ReturnType<typeof createSupabaseServerClient>>;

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
  if (metadata && typeof metadata === "object" && "gallery_images" in metadata) {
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

export async function saveEntryAction(
  formData: FormData
): Promise<EntryActionResult> {
  const supabase = await requireAdminSupabase();

  const id = String(formData.get("id") ?? "").trim();
  if (id && !UUID_RE.test(id)) {
    return { ok: false, error: "Invalid entry ID." };
  }

  const removeImage = formData.get("remove_image") === "on";
  const currentImageUrl = removeImage
    ? null
    : sanitizeSafeUrl(String(formData.get("current_image_url") ?? "").trim());

  const existingGalleryUrls = formData
    .getAll("existing_gallery_url")
    .filter((v): v is string => typeof v === "string")
    .map((v) => sanitizeSafeUrl(v.trim()))
    .filter((v): v is string => Boolean(v));

  const coverFile = formData.get("image_file");
  const hasCoverFile = coverFile instanceof File && coverFile.size > 0;
  if (hasCoverFile) {
    const check = validateUploadFile(coverFile, "image");
    if (!check.ok) return { ok: false, error: check.error };
  }

  const galleryFiles = formData
    .getAll("gallery_files")
    .filter((f): f is File => f instanceof File && f.size > 0);
  if (galleryFiles.length > MAX_GALLERY_FILES) {
    return {
      ok: false,
      error: `You can upload at most ${MAX_GALLERY_FILES} gallery images at once.`,
    };
  }
  for (const file of galleryFiles) {
    const check = validateUploadFile(file, "image");
    if (!check.ok) return { ok: false, error: check.error };
  }

  // Validate text/metadata payload BEFORE uploading any files to Storage.
  const preCheck = buildEntryPayload(
    formData,
    currentImageUrl,
    undefined,
    existingGalleryUrls
  );
  if (!preCheck.ok) {
    return { ok: false, error: preCheck.error };
  }

  // Snapshot previous asset paths when editing so replaced/removed files can be revoked.
  let previousAssetPaths: string[] = [];
  if (id) {
    const { data: existingRow } = await supabase
      .from("entries")
      .select("image_url, metadata")
      .eq("id", id)
      .maybeSingle();
    if (existingRow) {
      previousAssetPaths = collectEntryAssetPaths(
        existingRow.image_url,
        existingRow.metadata
      );
    }
  }

  const newlyUploadedPaths: string[] = [];
  let finalImageUrl = currentImageUrl;
  const uploadedGalleryUrls: string[] = [];

  if (hasCoverFile) {
    const ext = getSafeImageExtension(coverFile.type);
    const objectPath = `entries/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const bytes = new Uint8Array(await coverFile.arrayBuffer());

    const { error } = await supabase.storage
      .from("site-assets")
      .upload(objectPath, bytes, {
        contentType: coverFile.type,
        upsert: true,
      });

    if (error) {
      return { ok: false, error: `Upload failed: ${error.message}` };
    }

    newlyUploadedPaths.push(objectPath);
    const { data } = supabase.storage
      .from("site-assets")
      .getPublicUrl(objectPath);
    finalImageUrl = data.publicUrl;
  }

  for (let i = 0; i < galleryFiles.length; i++) {
    const file = galleryFiles[i];
    const ext = getSafeImageExtension(file.type);
    const objectPath = `entries/gallery-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    const { error } = await supabase.storage
      .from("site-assets")
      .upload(objectPath, bytes, {
        contentType: file.type,
        upsert: true,
      });

    if (error) {
      await removeStoragePathsBestEffort(supabase, newlyUploadedPaths);
      return { ok: false, error: `Gallery upload failed: ${error.message}` };
    }

    newlyUploadedPaths.push(objectPath);
    const { data } = supabase.storage
      .from("site-assets")
      .getPublicUrl(objectPath);
    uploadedGalleryUrls.push(data.publicUrl);
  }

  const finalGalleryUrls = [...existingGalleryUrls, ...uploadedGalleryUrls];
  const built = buildEntryPayload(
    formData,
    finalImageUrl,
    undefined,
    finalGalleryUrls
  );
  if (!built.ok) {
    await removeStoragePathsBestEffort(supabase, newlyUploadedPaths);
    return { ok: false, error: built.error };
  }

  if (id) {
    const { data: updatedRows, error } = await supabase
      .from("entries")
      .update(built.payload)
      .eq("id", id)
      .select("id");
    if (error || !updatedRows || updatedRows.length === 0) {
      await removeStoragePathsBestEffort(supabase, newlyUploadedPaths);
      return {
        ok: false,
        error: error?.message ?? "Entry not found or unauthorized.",
      };
    }

    const retainedPaths = new Set(
      collectEntryAssetPaths(built.payload.image_url, built.payload.metadata)
    );
    const obsoletePaths = previousAssetPaths.filter(
      (p) => !retainedPaths.has(p)
    );
    await removeStoragePathsBestEffort(supabase, obsoletePaths);
  } else {
    const { count } = await supabase
      .from("entries")
      .select("*", { count: "exact", head: true })
      .eq("type", built.payload.type);

    const { error } = await supabase
      .from("entries")
      .insert({ ...built.payload, display_order: (count ?? 0) + 1 });
    if (error) {
      await removeStoragePathsBestEffort(supabase, newlyUploadedPaths);
      return { ok: false, error: error.message };
    }
  }

  revalidateAllPublic();
  return {
    ok: true,
    message: id ? "Entry updated." : "Entry created.",
  };
}

export async function toggleEntryPublishedAction(
  id: string,
  nextPublished: boolean
): Promise<EntryActionResult> {
  const supabase = await requireAdminSupabase();
  if (!UUID_RE.test(id)) {
    return { ok: false, error: "Invalid entry ID." };
  }

  const { data, error } = await supabase
    .from("entries")
    .update({ published: nextPublished })
    .eq("id", id)
    .select("id");

  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) {
    return { ok: false, error: "Entry not found or unauthorized." };
  }

  revalidateAllPublic();
  return {
    ok: true,
    message: nextPublished ? "Published." : "Moved to draft.",
  };
}

export async function toggleEntryNewsAction(
  id: string,
  nextShowInNews: boolean
): Promise<EntryActionResult> {
  const supabase = await requireAdminSupabase();
  if (!UUID_RE.test(id)) {
    return { ok: false, error: "Invalid entry ID." };
  }

  const { data, error } = await supabase
    .from("entries")
    .update({ show_in_news: nextShowInNews })
    .eq("id", id)
    .select("id");

  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) {
    return { ok: false, error: "Entry not found or unauthorized." };
  }

  revalidateAllPublic();
  return {
    ok: true,
    message: nextShowInNews
      ? "Shown in Recent News."
      : "Hidden from Recent News.",
  };
}

export async function deleteEntryAction(
  id: string
): Promise<EntryActionResult> {
  const supabase = await requireAdminSupabase();
  if (!UUID_RE.test(id)) {
    return { ok: false, error: "Invalid entry ID." };
  }

  const { data, error } = await supabase
    .from("entries")
    .delete()
    .eq("id", id)
    .select("image_url, metadata");
  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) {
    return { ok: false, error: "Entry not found or unauthorized." };
  }

  const deletedPaths = data.flatMap((row) =>
    collectEntryAssetPaths(row.image_url, row.metadata)
  );
  await removeStoragePathsBestEffort(supabase, deletedPaths);

  revalidateAllPublic();
  return { ok: true, message: "Entry deleted." };
}

export async function reorderEntriesAction(
  orderedIds: string[]
): Promise<EntryActionResult> {
  const supabase = await requireAdminSupabase();

  if (
    !Array.isArray(orderedIds) ||
    orderedIds.length === 0 ||
    orderedIds.length > MAX_REORDER_IDS ||
    orderedIds.some((id) => typeof id !== "string" || !UUID_RE.test(id))
  ) {
    return { ok: false, error: "Invalid reorder request." };
  }

  let updatedCount = 0;
  for (let i = 0; i < orderedIds.length; i++) {
    const { data, error } = await supabase
      .from("entries")
      .update({ display_order: i + 1 })
      .eq("id", orderedIds[i])
      .select("id");
    if (error) return { ok: false, error: error.message };
    if (data && data.length > 0) updatedCount++;
  }

  if (updatedCount === 0) {
    return { ok: false, error: "No entries were updated." };
  }

  revalidateAllPublic();
  return { ok: true, message: "Order updated." };
}
