"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAuthorizedAdminUser } from "@/lib/supabase/auth";
import { extractStorageObjectPath } from "@/lib/supabase/assets";
import {
  getSafeImageExtension,
  parseLocalizedField,
  parseOptionalLocalizedField,
  parseTechStack,
  sanitizeSafeUrl,
  slugify,
  validateUploadFile,
} from "@/lib/admin/form-helpers";
import { buildCrossPostNewsPayload } from "@/lib/admin/news-crosspost";

export interface CrudActionResult {
  ok: boolean;
  error?: string;
  message?: string;
}

const PUBLISHABLE_TABLES = [
  "honors",
  "news",
  "publications",
  "projects",
  "notes",
] as const;

type PublishableTable = (typeof PUBLISHABLE_TABLES)[number];

async function requireAdminSupabase() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAuthorizedAdminUser(user)) {
    return null;
  }

  return supabase;
}

function revalidateAll() {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
}

function getOptionalUrl(formData: FormData, key: string): string | null {
  const val = String(formData.get(key) ?? "").trim();
  if (!val) return null;
  return sanitizeSafeUrl(val);
}

function parseCommaList(formData: FormData, key: string): string[] {
  return String(formData.get(key) ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseLineList(formData: FormData, key: string): string[] {
  return String(formData.get(key) ?? "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

async function resolveItemImageUpload(
  supabase: NonNullable<Awaited<ReturnType<typeof requireAdminSupabase>>>,
  formData: FormData,
  folder: "honors" | "news" | "publications" | "projects"
): Promise<{ ok: true; imageUrl: string | null } | { ok: false; error: string }> {
  if (formData.get("remove_image") === "on") {
    return { ok: true, imageUrl: null };
  }

  let imageUrl = getOptionalUrl(formData, "current_image_url");
  const file = formData.get("image_file");

  if (file instanceof File && file.size > 0) {
    const check = validateUploadFile(file, "image");
    if (!check.ok) return { ok: false, error: check.error };

    const ext = getSafeImageExtension(file.type);
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const { error: uploadErr } = await supabase.storage
      .from("site-assets")
      .upload(path, bytes, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadErr) {
      return { ok: false, error: `Image upload failed: ${uploadErr.message}` };
    }

    imageUrl = path;
  }

  return { ok: true, imageUrl };
}

const MAX_REORDER_IDS = 200;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function removeStoragePathsBestEffort(
  supabase: NonNullable<Awaited<ReturnType<typeof requireAdminSupabase>>>,
  paths: string[]
) {
  const unique = Array.from(new Set(paths.filter(Boolean)));
  if (unique.length === 0) return;
  try {
    await supabase.storage.from("site-assets").remove(unique);
  } catch {
    // Best-effort cleanup
  }
}

export async function saveProfileAction(
  _prev: CrudActionResult,
  formData: FormData
): Promise<CrudActionResult> {
  const supabase = await requireAdminSupabase();
  if (!supabase) return { ok: false, error: "Unauthorized. Please sign in." };

  const fullName = String(formData.get("full_name") ?? "").trim();
  const jobTitle = String(formData.get("job_title") ?? "").trim() || null;
  const alternateNames = parseCommaList(formData, "alternate_names");
  const affiliations = parseCommaList(formData, "affiliations");
  const knowsAbout = parseCommaList(formData, "knows_about");
  const email = String(formData.get("email") ?? "").trim();
  const calendarUrl = getOptionalUrl(formData, "calendar_url");
  const linkedinUrl =
    sanitizeSafeUrl(String(formData.get("linkedin_url") ?? "").trim()) ?? "";
  const githubUrl =
    sanitizeSafeUrl(String(formData.get("github_url") ?? "").trim()) ?? "";
  const scholarUrl = getOptionalUrl(formData, "scholar_url");
  const orcidUrl = getOptionalUrl(formData, "orcid_url");
  const sameAsUrls = parseLineList(formData, "same_as_urls")
    .map((u) => sanitizeSafeUrl(u))
    .filter((u): u is string => Boolean(u));
  const headline = parseLocalizedField(formData, "headline");
  const bio = parseLocalizedField(formData, "bio");
  const extendedBio = parseLocalizedField(formData, "extended_bio");
  const researchIntro = parseLocalizedField(formData, "research_intro");
  const callout = parseLocalizedField(formData, "callout");

  if (!fullName || !email || !headline.en || !bio.en) {
    return {
      ok: false,
      error: "Full Name, Email, EN Headline, and EN Bio are required.",
    };
  }

  const { data: existingProfile } = await supabase
    .from("site_profile")
    .select("headshot_url, cv_pdf_url")
    .eq("id", "main")
    .maybeSingle();

  let headshotUrl =
    formData.get("remove_headshot") === "on"
      ? null
      : getOptionalUrl(formData, "current_headshot_url");
  let cvPdfUrl =
    formData.get("remove_cv_pdf") === "on"
      ? null
      : getOptionalUrl(formData, "current_cv_pdf_url");

  const newlyUploadedPaths: string[] = [];

  const headshotFile = formData.get("headshot_file");
  if (headshotFile instanceof File && headshotFile.size > 0) {
    const check = validateUploadFile(headshotFile, "image");
    if (!check.ok) return { ok: false, error: check.error };

    const ext = getSafeImageExtension(headshotFile.type);
    const path = `profile/headshot-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const bytes = new Uint8Array(await headshotFile.arrayBuffer());
    const { error: uploadErr } = await supabase.storage
      .from("site-assets")
      .upload(path, bytes, {
        contentType: headshotFile.type,
        upsert: true,
      });

    if (uploadErr) {
      return { ok: false, error: `Headshot upload failed: ${uploadErr.message}` };
    }

    newlyUploadedPaths.push(path);
    const { data: publicUrl } = supabase.storage
      .from("site-assets")
      .getPublicUrl(path);
    headshotUrl = publicUrl.publicUrl;
  }

  const cvFile = formData.get("cv_pdf_file");
  if (cvFile instanceof File && cvFile.size > 0) {
    const check = validateUploadFile(cvFile, "pdf");
    if (!check.ok) {
      await removeStoragePathsBestEffort(supabase, newlyUploadedPaths);
      return { ok: false, error: check.error };
    }

    const path = `profile/cv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.pdf`;
    const bytes = new Uint8Array(await cvFile.arrayBuffer());
    const { error: uploadErr } = await supabase.storage
      .from("site-assets")
      .upload(path, bytes, {
        contentType: "application/pdf",
        upsert: true,
      });

    if (uploadErr) {
      await removeStoragePathsBestEffort(supabase, newlyUploadedPaths);
      return { ok: false, error: `CV upload failed: ${uploadErr.message}` };
    }

    newlyUploadedPaths.push(path);
    const { data: publicUrl } = supabase.storage
      .from("site-assets")
      .getPublicUrl(path);
    cvPdfUrl = publicUrl.publicUrl;
  }

  const { error } = await supabase.from("site_profile").upsert({
    id: "main",
    full_name: fullName,
    job_title: jobTitle,
    alternate_names: alternateNames,
    affiliations,
    knows_about: knowsAbout,
    email,
    calendar_url: calendarUrl,
    linkedin_url: linkedinUrl,
    github_url: githubUrl,
    scholar_url: scholarUrl,
    orcid_url: orcidUrl,
    same_as_urls: sameAsUrls,
    headline,
    bio,
    extended_bio: extendedBio,
    research_intro: researchIntro,
    callout,
    headshot_url: headshotUrl,
    cv_pdf_url: cvPdfUrl,
  });

  if (error) {
    await removeStoragePathsBestEffort(supabase, newlyUploadedPaths);
    return { ok: false, error: error.message };
  }

  // Revoke replaced or removed profile media from public site-assets storage.
  const obsoletePaths: string[] = [];
  const nextHeadshotPath = extractStorageObjectPath(headshotUrl);
  const prevHeadshotPath = extractStorageObjectPath(
    existingProfile?.headshot_url
  );
  if (prevHeadshotPath && prevHeadshotPath !== nextHeadshotPath) {
    obsoletePaths.push(prevHeadshotPath);
  }
  const nextCvPath = extractStorageObjectPath(cvPdfUrl);
  const prevCvPath = extractStorageObjectPath(existingProfile?.cv_pdf_url);
  if (prevCvPath && prevCvPath !== nextCvPath) {
    obsoletePaths.push(prevCvPath);
  }
  await removeStoragePathsBestEffort(supabase, obsoletePaths);

  revalidateAll();
  return { ok: true, message: "Profile saved and published." };
}

const REORDERABLE_TABLES = ["honors", "publications", "projects"] as const;
type ReorderableTable = (typeof REORDERABLE_TABLES)[number];

export async function reorderItemsAction(
  table: ReorderableTable,
  orderedIds: string[]
): Promise<CrudActionResult> {
  if (!REORDERABLE_TABLES.includes(table)) {
    return { ok: false, error: "Invalid collection." };
  }

  const supabase = await requireAdminSupabase();
  if (!supabase) return { ok: false, error: "Unauthorized." };

  if (
    !Array.isArray(orderedIds) ||
    orderedIds.length === 0 ||
    orderedIds.length > MAX_REORDER_IDS ||
    orderedIds.some((id) => typeof id !== "string" || !UUID_RE.test(id))
  ) {
    return { ok: false, error: "Invalid reorder request." };
  }

  const results = await Promise.all(
    orderedIds.map((id, index) =>
      supabase
        .from(table)
        .update({ display_order: index + 1 })
        .eq("id", id)
        .select("id")
    )
  );

  const failed = results.find((r) => r.error);
  if (failed?.error) {
    return { ok: false, error: failed.error.message };
  }

  const updatedCount = results.filter((r) => r.data && r.data.length > 0).length;
  if (updatedCount === 0) {
    return { ok: false, error: "No items were updated." };
  }

  revalidateAll();
  return { ok: true, message: "Order updated." };
}

export async function togglePublishedAction(
  table: PublishableTable,
  id: string,
  nextPublished: boolean
): Promise<CrudActionResult> {
  if (!PUBLISHABLE_TABLES.includes(table)) {
    return { ok: false, error: "Invalid collection." };
  }

  const supabase = await requireAdminSupabase();
  if (!supabase) return { ok: false, error: "Unauthorized." };

  if (!UUID_RE.test(id)) {
    return { ok: false, error: "Invalid item ID." };
  }

  const { data, error } = await supabase
    .from(table)
    .update({ published: nextPublished })
    .eq("id", id)
    .select("id");

  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) {
    return { ok: false, error: "Item not found or unauthorized." };
  }

  revalidateAll();
  return { ok: true };
}

export async function saveHonorAction(
  formData: FormData
): Promise<CrudActionResult> {
  const supabase = await requireAdminSupabase();
  if (!supabase) return { ok: false, error: "Unauthorized." };

  const id = String(formData.get("id") ?? "").trim();
  const title = parseLocalizedField(formData, "title");
  const note = parseLocalizedField(formData, "note");
  const year = String(formData.get("year") ?? "").trim();
  const url = getOptionalUrl(formData, "url");
  const displayOrder = Number(formData.get("display_order") ?? 0) || 0;
  const published = formData.get("published") === "on";

  if (!title.en || !year) {
    return { ok: false, error: "EN Title and Year are required." };
  }

  const imageRes = await resolveItemImageUpload(supabase, formData, "honors");
  if (!imageRes.ok) return { ok: false, error: imageRes.error };

  const payload = {
    title,
    note,
    year,
    url,
    image_url: imageRes.imageUrl,
    display_order: displayOrder,
    published,
  };

  const { error } = id
    ? await supabase.from("honors").update(payload).eq("id", id)
    : await supabase.from("honors").insert(payload);

  if (error) return { ok: false, error: error.message };

  let crossPosted = false;
  if (!id && formData.get("also_post_news") === "on") {
    const newsPayload = buildCrossPostNewsPayload({
      kind: "honor",
      title,
      summary: note,
      url,
      imageUrl: imageRes.imageUrl,
      published,
    });
    const { error: newsErr } = await supabase.from("news").insert(newsPayload);
    if (!newsErr) crossPosted = true;
  }

  revalidateAll();
  return {
    ok: true,
    message: id
      ? "Honor updated."
      : crossPosted
        ? "Honor created and posted to Recent News."
        : "Honor created.",
  };
}

export async function deleteHonorAction(id: string): Promise<CrudActionResult> {
  const supabase = await requireAdminSupabase();
  if (!supabase) return { ok: false, error: "Unauthorized." };

  const { error } = await supabase.from("honors").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidateAll();
  return { ok: true, message: "Honor deleted." };
}

export async function saveNewsAction(
  formData: FormData
): Promise<CrudActionResult> {
  const supabase = await requireAdminSupabase();
  if (!supabase) return { ok: false, error: "Unauthorized." };

  const id = String(formData.get("id") ?? "").trim();
  const date = String(formData.get("date") ?? "").trim();
  const category = String(formData.get("category") ?? "Update").trim() || "Update";
  const featured = formData.get("featured") === "on";
  const title = parseLocalizedField(formData, "title");
  const summary = parseLocalizedField(formData, "summary");
  const url = getOptionalUrl(formData, "url");
  const published = formData.get("published") === "on";

  if (!date || !title.en || !summary.en) {
    return { ok: false, error: "Date, EN Title, and EN Summary are required." };
  }

  const imageRes = await resolveItemImageUpload(supabase, formData, "news");
  if (!imageRes.ok) return { ok: false, error: imageRes.error };

  const payload = {
    date,
    category,
    featured,
    title,
    summary,
    url,
    image_url: imageRes.imageUrl,
    published,
  };
  const { error } = id
    ? await supabase.from("news").update(payload).eq("id", id)
    : await supabase.from("news").insert(payload);

  if (error) return { ok: false, error: error.message };

  revalidateAll();
  return { ok: true, message: id ? "News updated." : "News created." };
}

export async function deleteNewsAction(id: string): Promise<CrudActionResult> {
  const supabase = await requireAdminSupabase();
  if (!supabase) return { ok: false, error: "Unauthorized." };

  const { error } = await supabase.from("news").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidateAll();
  return { ok: true, message: "News deleted." };
}

export async function savePublicationAction(
  formData: FormData
): Promise<CrudActionResult> {
  const supabase = await requireAdminSupabase();
  if (!supabase) return { ok: false, error: "Unauthorized." };

  const id = String(formData.get("id") ?? "").trim();
  const venue = String(formData.get("venue") ?? "").trim();
  const year = String(formData.get("year") ?? "").trim();
  const title = parseLocalizedField(formData, "title");
  const summary = parseLocalizedField(formData, "summary");
  const doiOrUrl = getOptionalUrl(formData, "doi_or_url");
  const linkLabel = parseOptionalLocalizedField(formData, "link_label");
  const badge = parseOptionalLocalizedField(formData, "badge");
  const displayOrder = Number(formData.get("display_order") ?? 0) || 0;
  const published = formData.get("published") === "on";

  if (!venue || !year || !title.en || !summary.en) {
    return {
      ok: false,
      error: "Venue, Year, EN Title, and EN Summary are required.",
    };
  }

  const imageRes = await resolveItemImageUpload(
    supabase,
    formData,
    "publications"
  );
  if (!imageRes.ok) return { ok: false, error: imageRes.error };

  const payload = {
    venue,
    year,
    title,
    summary,
    doi_or_url: doiOrUrl,
    link_label: linkLabel,
    badge,
    image_url: imageRes.imageUrl,
    display_order: displayOrder,
    published,
  };

  const { error } = id
    ? await supabase.from("publications").update(payload).eq("id", id)
    : await supabase.from("publications").insert(payload);

  if (error) return { ok: false, error: error.message };

  let crossPosted = false;
  if (!id && formData.get("also_post_news") === "on") {
    const newsPayload = buildCrossPostNewsPayload({
      kind: "publication",
      title,
      summary,
      url: doiOrUrl,
      imageUrl: imageRes.imageUrl,
      published,
    });
    const { error: newsErr } = await supabase.from("news").insert(newsPayload);
    if (!newsErr) crossPosted = true;
  }

  revalidateAll();
  return {
    ok: true,
    message: id
      ? "Publication updated."
      : crossPosted
        ? "Publication created and posted to Recent News."
        : "Publication created.",
  };
}

export async function deletePublicationAction(
  id: string
): Promise<CrudActionResult> {
  const supabase = await requireAdminSupabase();
  if (!supabase) return { ok: false, error: "Unauthorized." };

  const { error } = await supabase.from("publications").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidateAll();
  return { ok: true, message: "Publication deleted." };
}

export async function saveProjectAction(
  formData: FormData
): Promise<CrudActionResult> {
  const supabase = await requireAdminSupabase();
  if (!supabase) return { ok: false, error: "Unauthorized." };

  const id = String(formData.get("id") ?? "").trim();
  const category = parseLocalizedField(formData, "category");
  const title = parseLocalizedField(formData, "title");
  const summary = parseLocalizedField(formData, "summary");
  const techStack = parseTechStack(String(formData.get("tech_stack") ?? ""));
  const url = getOptionalUrl(formData, "url");
  const featured = formData.get("featured") === "on";
  const displayOrder = Number(formData.get("display_order") ?? 0) || 0;
  const published = formData.get("published") === "on";

  if (!category.en || !title.en || !summary.en) {
    return {
      ok: false,
      error: "EN Category, EN Title, and EN Summary are required.",
    };
  }

  const imageRes = await resolveItemImageUpload(supabase, formData, "projects");
  if (!imageRes.ok) return { ok: false, error: imageRes.error };

  const payload = {
    category,
    title,
    summary,
    tech_stack: techStack,
    url,
    image_url: imageRes.imageUrl,
    featured,
    display_order: displayOrder,
    published,
  };

  const { error } = id
    ? await supabase.from("projects").update(payload).eq("id", id)
    : await supabase.from("projects").insert(payload);

  if (error) return { ok: false, error: error.message };

  let crossPosted = false;
  if (!id && formData.get("also_post_news") === "on") {
    const newsPayload = buildCrossPostNewsPayload({
      kind: "project",
      title,
      summary,
      url,
      imageUrl: imageRes.imageUrl,
      published,
    });
    const { error: newsErr } = await supabase.from("news").insert(newsPayload);
    if (!newsErr) crossPosted = true;
  }

  revalidateAll();
  return {
    ok: true,
    message: id
      ? "Project updated."
      : crossPosted
        ? "Project created and posted to Recent News."
        : "Project created.",
  };
}

export async function deleteProjectAction(
  id: string
): Promise<CrudActionResult> {
  const supabase = await requireAdminSupabase();
  if (!supabase) return { ok: false, error: "Unauthorized." };

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidateAll();
  return { ok: true, message: "Project deleted." };
}

export async function saveNoteAction(
  formData: FormData
): Promise<CrudActionResult> {
  const supabase = await requireAdminSupabase();
  if (!supabase) return { ok: false, error: "Unauthorized." };

  const id = String(formData.get("id") ?? "").trim();
  const title = parseLocalizedField(formData, "title");
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const slug = slugify(rawSlug || title.en);
  const date = String(formData.get("date") ?? "").trim();
  const topic = parseLocalizedField(formData, "topic");
  const excerpt = parseLocalizedField(formData, "excerpt");
  const body = parseLocalizedField(formData, "body");
  const published = formData.get("published") === "on";

  if (!slug || !date || !title.en || !body.en) {
    return {
      ok: false,
      error: "Slug, Date, EN Title, and EN Body are required.",
    };
  }

  const payload = { slug, date, topic, title, excerpt, body, published };
  const { error } = id
    ? await supabase.from("notes").update(payload).eq("id", id)
    : await supabase.from("notes").insert(payload);

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: `A note with slug "${slug}" already exists. Please choose another slug.`,
      };
    }
    return { ok: false, error: error.message };
  }

  let crossPosted = false;
  if (!id && formData.get("also_post_news") === "on") {
    const newsPayload = buildCrossPostNewsPayload({
      kind: "note",
      title,
      summary: excerpt,
      slug,
      date,
      published,
    });
    const { error: newsErr } = await supabase.from("news").insert(newsPayload);
    if (!newsErr) crossPosted = true;
  }

  revalidateAll();
  return {
    ok: true,
    message: id
      ? "Note updated."
      : crossPosted
        ? "Note created and posted to Recent News."
        : "Note created.",
  };
}

export async function deleteNoteAction(id: string): Promise<CrudActionResult> {
  const supabase = await requireAdminSupabase();
  if (!supabase) return { ok: false, error: "Unauthorized." };

  const { error } = await supabase.from("notes").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidateAll();
  return { ok: true, message: "Note deleted." };
}
