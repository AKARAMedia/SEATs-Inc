"use server";

import { redirect } from "next/navigation";
import { publishChange } from "@/lib/admin/rebuild";
import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { db, ready } from "@/db";
import { posts, translationItems, type Post } from "@/db/schema";
import { ensureBaseline, getVersion, logActivity, saveVersion } from "@/lib/admin/activity";
import type { Session } from "@/lib/auth";
import { htmlText } from "@/lib/translation/text";
import { login, logout, requireAdmin } from "@/lib/auth";
import { can } from "@/lib/auth/permissions";
import { applyImageChanges, insertMirroredImages, parseMirrorImages, syncImagesTo } from "@/lib/media/image-mirror";
import { NEWS_TAG } from "@/lib/news";
import { sanitizeBody, slugify, stripTags } from "@/lib/utils/sanitize";

export type FormState = { error?: string; fieldErrors?: Record<string, string>; ok?: string } | undefined;

// ---------- auth ----------

export async function loginAction(_: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };
  const result = await login(email, password);
  if (!result.ok) return { error: result.error };
  await logActivity({ id: result.user.id, name: result.user.name, email: result.user.email }, "user.login");
  redirect("/admin/");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login/");
}

// ---------- posts ----------

// English fields + the shared (language-agnostic) ones. Split from Japanese below so saving one
// language sanitizes and writes only that language's body - saving both together in one request was
// enough CPU work (sanitizing two full rich-text bodies) to risk Cloudflare's free-plan 10ms per-request
// limit (error 1102) on image-heavy posts.
const EnglishInput = z.object({
  id: z.coerce.number().int().positive().optional(),
  titleEn: z.string().trim().min(1, "English title is required").max(300),
  excerptEn: z.string().trim().max(1000).default(""),
  bodyEn: z.string().default(""),
  slug: z.string().trim().max(120).default(""),
  categoryId: z.coerce.number().int().positive().nullable().catch(null),
  imageUrl: z
    .string()
    .trim()
    .refine((v) => v === "" || v.startsWith("/") || /^https:\/\//.test(v), "Invalid image URL")
    .default(""),
  publishedAt: z.string().min(1, "Date is required"),
  published: z.boolean(),
});

const JapaneseInput = z.object({
  id: z.coerce.number().int().positive(),
  titleJa: z.string().trim().max(300).default(""),
  excerptJa: z.string().trim().max(1000).default(""),
  bodyJa: z.string().default(""),
});

/**
 * After any change to a post: keep a version, log it, and if the Japanese was edited directly
 * (not via the Translation Center) drop the translation draft so it is rebuilt from the live text.
 */
async function afterPostChange(id: number, prev: Post | undefined, who: Session, action: string, note = "") {
  const [cur] = await db.select().from(posts).where(eq(posts.id, id));
  if (!cur) return;
  await ensureBaseline(`post:${id}`, prev);
  await saveVersion(`post:${id}`, cur, who, note);
  // Compare visible text: re-saving through the editor reformats HTML without changing the words
  const jaChanged = prev && (prev.titleJa !== cur.titleJa || prev.excerptJa !== cur.excerptJa || htmlText(prev.bodyJa) !== htmlText(cur.bodyJa));
  if (jaChanged) {
    await db.delete(translationItems).where(eq(translationItems.key, `post:${id}`));
  }
  await logActivity(who, action, { type: "post", id, summary: cur.titleEn });
}

async function getPost(id: number | undefined) {
  if (!id) return undefined;
  const [row] = await db.select().from(posts).where(eq(posts.id, id));
  return row;
}

export async function saveEnglishAction(_: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAdmin("editPosts");
  await ready();
  const parsed = EnglishInput.safeParse({
    ...Object.fromEntries(formData),
    id: formData.get("id") || undefined,
    categoryId: formData.get("categoryId") || null,
    published: formData.get("published") === "on",
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: "Please fix the highlighted fields.", fieldErrors };
  }
  const d = parsed.data;

  const slug = slugify(d.slug || d.titleEn) || `post-${Date.now()}`;
  const clash = await db
    .select({ id: posts.id })
    .from(posts)
    .where(d.id ? and(eq(posts.slug, slug), ne(posts.id, d.id)) : eq(posts.slug, slug));
  if (clash.length) return { error: "That URL slug is already used by another post.", fieldErrors: { slug: "Slug already in use" } };

  // Datetime-local input is entered in Cambodia time (UTC+7)
  const publishedAt = new Date(d.publishedAt.length === 16 ? `${d.publishedAt}:00+07:00` : d.publishedAt);
  if (Number.isNaN(publishedAt.getTime())) return { fieldErrors: { publishedAt: "Invalid date" }, error: "Invalid date." };

  const bodyEn = sanitizeBody(d.bodyEn);
  const values = {
    slug,
    titleEn: d.titleEn,
    // Auto-fill the excerpt from the body when left blank
    excerptEn: d.excerptEn || stripTags(bodyEn).slice(0, 300),
    bodyEn,
    categoryId: d.categoryId,
    imageUrl: d.imageUrl || null,
    publishedAt,
    published: d.published,
    updatedAt: new Date(),
  };

  let id = d.id;
  const prev = await getPost(id);
  // English and Japanese always use the same images: the Japanese body is brought in line with the English
  // one being saved (images added in English appear in Japanese at the same block position, images removed
  // from English disappear from Japanese, see image-mirror.ts). Only when a Japanese body already exists -
  // images alone would stop the JP page falling back to English.
  const mirroredJa = stripTags(prev?.bodyJa ?? "") ? syncImagesTo(prev?.bodyJa ?? "", bodyEn) : (prev?.bodyJa ?? "");
  const jaPatch = mirroredJa !== (prev?.bodyJa ?? "") ? { bodyJa: mirroredJa } : {};
  if (id) {
    await db.update(posts).set({ ...values, ...jaPatch }).where(eq(posts.id, id));
  } else {
    [{ id }] = await db.insert(posts).values({ ...values, ...jaPatch }).returning({ id: posts.id });
  }
  await afterPostChange(id!, prev, session, d.id ? "post.update" : "post.create");
  publishChange(NEWS_TAG, [slug, prev?.slug]);
  redirect(`/admin/posts/${id}/?flash=${d.id ? "saved" : "created"}`);
}

/** Japanese-only save: also what translators use, since they may only ever touch these fields. */
export async function saveJapaneseAction(_: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAdmin("viewPosts");
  await ready();
  const t = JapaneseInput.safeParse(Object.fromEntries(formData));
  if (!t.success) return { error: "Invalid input." };
  const submittedJa = sanitizeBody(t.data.bodyJa);
  const prev = await getPost(t.data.id);
  // Translators may only touch Japanese, so only editors carry image edits into the English body. Image
  // edits made in the Japanese body (deleted, or added - also by pasting/dragging) go into the English body,
  // then the Japanese body is brought in line with it so both use the same images. Not when the Japanese
  // body is being emptied (the JP page then falls back to English, which must not lose its images).
  const syncImages = can(session.role, "editPosts") && !!stripTags(submittedJa);
  const mirroredEn = syncImages
    ? insertMirroredImages(applyImageChanges(prev?.bodyEn ?? "", prev?.bodyJa ?? "", submittedJa), parseMirrorImages(formData.get("mirrorImages")))
    : (prev?.bodyEn ?? "");
  const bodyJa = syncImages ? syncImagesTo(submittedJa, mirroredEn) : submittedJa;
  await db
    .update(posts)
    .set({
      titleJa: t.data.titleJa,
      excerptJa: t.data.excerptJa || stripTags(bodyJa).slice(0, 120),
      bodyJa,
      ...(mirroredEn !== (prev?.bodyEn ?? "") ? { bodyEn: mirroredEn } : {}),
      updatedAt: new Date(),
    })
    .where(eq(posts.id, t.data.id));
  await afterPostChange(t.data.id, prev, session, "post.translate", "Japanese edited");
  publishChange(NEWS_TAG, prev?.slug);
  redirect(`/admin/posts/${t.data.id}/?flash=saved`);
}

/** Duplicates a post as a new unpublished draft, so it can be used as a starting point for a new one. */
export async function clonePostAction(formData: FormData) {
  const who = await requireAdmin("editPosts");
  await ready();
  const id = Number(formData.get("id"));
  const source = await getPost(id);
  if (!source) redirect("/admin/posts/");

  let slug = slugify(`${source.slug}-copy`);
  for (let n = 2; (await db.select({ id: posts.id }).from(posts).where(eq(posts.slug, slug))).length; n++) {
    slug = slugify(`${source.slug}-copy-${n}`);
  }

  const [{ id: newId }] = await db
    .insert(posts)
    .values({
      slug,
      titleEn: source.titleEn,
      titleJa: source.titleJa,
      excerptEn: source.excerptEn,
      excerptJa: source.excerptJa,
      bodyEn: source.bodyEn,
      bodyJa: source.bodyJa,
      categoryId: source.categoryId,
      imageUrl: source.imageUrl,
      publishedAt: new Date(),
      published: false,
    })
    .returning({ id: posts.id });

  await afterPostChange(newId, undefined, who, "post.clone", `Cloned from "${source.titleEn}"`);
  redirect(`/admin/posts/${newId}/?flash=created`);
}

export async function deletePostAction(formData: FormData) {
  const who = await requireAdmin("editPosts");
  await ready();
  const id = Number(formData.get("id"));
  if (Number.isInteger(id)) {
    const [row] = await db.delete(posts).where(eq(posts.id, id)).returning();
    await db.delete(translationItems).where(eq(translationItems.key, `post:${id}`));
    // Versions are kept, so a deleted post can still be recovered from the database if needed
    if (row) await logActivity(who, "post.delete", { type: "post", id, summary: row.titleEn });
    publishChange(NEWS_TAG, row?.slug);
  } else {
    publishChange(NEWS_TAG);
  }
  redirect("/admin/posts/?flash=deleted");
}

export async function togglePublishAction(formData: FormData) {
  const who = await requireAdmin("editPosts");
  await ready();
  const id = Number(formData.get("id"));
  const published = formData.get("published") === "true";
  if (Number.isInteger(id)) {
    const prev = await getPost(id);
    await db.update(posts).set({ published, updatedAt: new Date() }).where(eq(posts.id, id));
    await afterPostChange(id, prev, who, published ? "post.publish" : "post.unpublish");
    publishChange(NEWS_TAG, prev?.slug);
  } else {
    publishChange(NEWS_TAG);
  }
}

/** Put a post back to how it was in an earlier version (the current state is kept as a version too). */
export async function restorePostVersionAction(formData: FormData) {
  const who = await requireAdmin("editPosts");
  await ready();
  const id = Number(formData.get("id"));
  const versionId = Number(formData.get("versionId"));
  const v = await getVersion(`post:${id}`, versionId);
  const prev = await getPost(id);
  if (!v || !prev) redirect(`/admin/posts/${id}/`);
  const d = v.data as Post;
  // Keep the current slug if the old one is now used by another post
  const [clash] = await db.select({ id: posts.id }).from(posts).where(and(eq(posts.slug, d.slug), ne(posts.id, id)));
  const restoredSlug = clash ? prev.slug : d.slug;
  await db
    .update(posts)
    .set({
      slug: restoredSlug,
      titleEn: d.titleEn,
      titleJa: d.titleJa,
      excerptEn: d.excerptEn,
      excerptJa: d.excerptJa,
      bodyEn: d.bodyEn,
      bodyJa: d.bodyJa,
      categoryId: d.categoryId,
      imageUrl: d.imageUrl,
      published: d.published,
      publishedAt: new Date(d.publishedAt),
      updatedAt: new Date(),
    })
    .where(eq(posts.id, id));
  await afterPostChange(id, prev, who, "post.restore", `Restored version from ${new Date(v.createdAt).toLocaleString("en-GB", { timeZone: "Asia/Phnom_Penh" })}`);
  publishChange(NEWS_TAG, [restoredSlug, prev.slug]);
  redirect(`/admin/posts/${id}/?flash=restored`);
}
