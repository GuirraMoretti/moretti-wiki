"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAuthorizedAdminUser } from "@/lib/supabase/auth";
import {
  getSafeImageExtension,
  validateUploadFile,
} from "@/lib/admin/form-helpers";
import { buildEntryPayload } from "@/lib/admin/entry-payload";

export type EntryActionResult =
  | { ok: true; message: string }
  | { ok: false; error: string };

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

async function resolveEntryImageUrl(
  formData: FormData,
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>
): Promise<{ ok: true; url: string | null } | { ok: false; error: string }> {
  const currentUrl = String(formData.get("current_image_url") ?? "").trim();
  const removeImage = formData.get("remove_image") === "on";
  let imageUrl: string | null = removeImage ? null : currentUrl || null;

  const file = formData.get("image_file");
  if (file instanceof File && file.size > 0) {
    const check = validateUploadFile(file, "image");
    if (!check.ok) {
      return { ok: false, error: check.error };
    }
    const ext = getSafeImageExtension(file.type);
    const objectPath = `entries/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    const { error } = await supabase.storage
      .from("site-assets")
      .upload(objectPath, bytes, {
        contentType: file.type,
        upsert: true,
      });

    if (error) {
      return { ok: false, error: `Upload failed: ${error.message}` };
    }

    const { data } = supabase.storage.from("site-assets").getPublicUrl(objectPath);
    imageUrl = data.publicUrl;
  }

  return { ok: true, url: imageUrl };
}

async function resolveGalleryImageUrls(
  formData: FormData,
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>
): Promise<{ ok: true; urls: string[] } | { ok: false; error: string }> {
  const existingUrls = formData
    .getAll("existing_gallery_url")
    .filter((v): v is string => typeof v === "string")
    .map((v) => v.trim())
    .filter(Boolean);

  const uploadedUrls: string[] = [];
  const files = formData.getAll("gallery_files");

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (!(file instanceof File) || file.size === 0) continue;

    const check = validateUploadFile(file, "image");
    if (!check.ok) {
      return { ok: false, error: check.error };
    }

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
      return { ok: false, error: `Gallery upload failed: ${error.message}` };
    }

    const { data } = supabase.storage
      .from("site-assets")
      .getPublicUrl(objectPath);
    uploadedUrls.push(data.publicUrl);
  }

  return { ok: true, urls: [...existingUrls, ...uploadedUrls] };
}

export async function saveEntryAction(
  formData: FormData
): Promise<EntryActionResult> {
  const supabase = await requireAdminSupabase();

  const id = String(formData.get("id") ?? "").trim();
  const imgResult = await resolveEntryImageUrl(formData, supabase);
  if (!imgResult.ok) {
    return { ok: false, error: imgResult.error };
  }

  const galleryResult = await resolveGalleryImageUrls(formData, supabase);
  if (!galleryResult.ok) {
    return { ok: false, error: galleryResult.error };
  }

  const built = buildEntryPayload(
    formData,
    imgResult.url,
    undefined,
    galleryResult.urls
  );
  if (!built.ok) {
    return { ok: false, error: built.error };
  }

  if (id) {
    const { error } = await supabase
      .from("entries")
      .update(built.payload)
      .eq("id", id);
    if (error) return { ok: false, error: error.message };
  } else {
    const { count } = await supabase
      .from("entries")
      .select("*", { count: "exact", head: true })
      .eq("type", built.payload.type);

    const { error } = await supabase
      .from("entries")
      .insert({ ...built.payload, display_order: (count ?? 0) + 1 });
    if (error) return { ok: false, error: error.message };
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

  const { error } = await supabase
    .from("entries")
    .update({ published: nextPublished })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };
  revalidateAllPublic();
  return { ok: true, message: nextPublished ? "Published." : "Moved to draft." };
}

export async function toggleEntryNewsAction(
  id: string,
  nextShowInNews: boolean
): Promise<EntryActionResult> {
  const supabase = await requireAdminSupabase();

  const { error } = await supabase
    .from("entries")
    .update({ show_in_news: nextShowInNews })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };
  revalidateAllPublic();
  return {
    ok: true,
    message: nextShowInNews ? "Shown in Recent News." : "Hidden from Recent News.",
  };
}

export async function deleteEntryAction(
  id: string
): Promise<EntryActionResult> {
  const supabase = await requireAdminSupabase();

  const { error } = await supabase.from("entries").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidateAllPublic();
  return { ok: true, message: "Entry deleted." };
}

export async function reorderEntriesAction(
  orderedIds: string[]
): Promise<EntryActionResult> {
  const supabase = await requireAdminSupabase();

  for (let i = 0; i < orderedIds.length; i++) {
    const { error } = await supabase
      .from("entries")
      .update({ display_order: i + 1 })
      .eq("id", orderedIds[i]);
    if (error) return { ok: false, error: error.message };
  }

  revalidateAllPublic();
  return { ok: true, message: "Order updated." };
}
