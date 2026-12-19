"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAuthorizedAdminUser } from "@/lib/supabase/auth";
import { validateUploadFile } from "@/lib/admin/form-helpers";
import {
  SIGNATURE_PHOTO_ALLOWED_TYPES,
  SIGNATURE_PHOTO_OBJECT_PATH,
} from "@/lib/admin/email-signature";

export type SignaturePhotoUploadResult =
  | { ok: true; message: string; uploadedAt: number }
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

/**
 * Replaces the single public signature photo (also the site icon) at a fixed
 * Storage path, so signatures already pasted into Gmail keep a working URL.
 */
export async function uploadSignaturePhotoAction(
  formData: FormData
): Promise<SignaturePhotoUploadResult> {
  const supabase = await requireAdminSupabase();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Please choose an image to upload." };
  }

  const check = validateUploadFile(file, "image");
  if (!check.ok) {
    return { ok: false, error: check.error };
  }
  const type = file.type.toLowerCase();
  if (!SIGNATURE_PHOTO_ALLOWED_TYPES.has(type)) {
    return {
      ok: false,
      error: "Signature photo must be a JPEG or PNG (best support in email).",
    };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const { error } = await supabase.storage
    .from("site-assets")
    .upload(SIGNATURE_PHOTO_OBJECT_PATH, bytes, {
      contentType: type,
      cacheControl: "300",
      upsert: true,
    });

  if (error) {
    return { ok: false, error: `Photo upload failed: ${error.message}` };
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");

  return {
    ok: true,
    message:
      "Photo updated. Gmail, the preview, and the site icon may take a few minutes to refresh.",
    uploadedAt: Date.now(),
  };
}
