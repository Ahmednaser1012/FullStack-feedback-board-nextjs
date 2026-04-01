"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { postsDb, db } from "@/lib/db";
import { feedbackSchema } from "@/lib/validations/feedback";
import type { PostStatus } from "@/types/feedback";

async function getUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

function extractStoragePath(url: string): string | null {
  try {
    const match = url.match(/\/attachments\/(.+)$/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export async function createPost(formData: FormData) {
  const user = await getUser();
  if (!user) return { error: "You must be logged in to create a post." };

  const parsed = feedbackSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    category: formData.get("category"),
    attachment_url: formData.get("attachment_url") || undefined,
  });

  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Please fill in all required fields.";
    return { error: firstError };
  }

  try {
    const post = await postsDb.create({
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      status: "open",
      author_id: user.id,
      attachment_url: parsed.data.attachment_url || null,
    });
    revalidatePath("/");
    return { redirectTo: `/posts/${post.id}` };
  } catch (error) {
    console.error("Error creating post:", error);
    return { error: "Failed to create post. Please try again." };
  }
}

export async function updatePost(id: string, formData: FormData) {
  const user = await getUser();
  if (!user) return { error: "You must be logged in." };

  const existing = await postsDb.getById(id);
  if (!existing) return { error: "Post not found." };
  if (existing.author_id !== user.id) return { error: "You can only edit your own posts." };

  const parsed = feedbackSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    category: formData.get("category"),
    attachment_url: formData.get("attachment_url") || undefined,
  });

  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Please fill in all required fields.";
    return { error: firstError };
  }

  const newUrl = parsed.data.attachment_url || null;

  try {
    if (existing.attachment_url && newUrl !== existing.attachment_url) {
      const path = extractStoragePath(existing.attachment_url);
      if (path) await db.storage.from("attachments").remove([path]);
    }

    await postsDb.update(id, {
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      attachment_url: newUrl,
    });

    revalidatePath("/");
    revalidatePath(`/posts/${id}`);
    return { redirectTo: `/posts/${id}` };
  } catch (error) {
    console.error("Error updating post:", error);
    return { error: "Failed to update post. Please try again." };
  }
}

export async function deletePost(id: string) {
  const user = await getUser();
  if (!user) return { error: "You must be logged in." };

  const existing = await postsDb.getById(id);
  if (!existing) return { error: "Post not found." };
  if (existing.author_id !== user.id) return { error: "You can only delete your own posts." };

  try {
    if (existing.attachment_url) {
      const path = extractStoragePath(existing.attachment_url);
      if (path) await db.storage.from("attachments").remove([path]);
    }

    await postsDb.delete(id);
    revalidatePath("/");
    return { redirectTo: "/" };
  } catch (error) {
    console.error("Error deleting post:", error);
    return { error: "Failed to delete post. Please try again." };
  }
}

export async function updatePostStatus(id: string, status: PostStatus) {
  const user = await getUser();
  if (!user) return { error: "You must be logged in." };

  const existing = await postsDb.getById(id);
  if (!existing) return { error: "Post not found." };
  if (existing.author_id !== user.id) return { error: "You can only update your own posts." };

  try {
    await postsDb.update(id, { status });
    revalidatePath(`/posts/${id}`);
    revalidatePath("/");
    return { success: true };
  } catch {
    return { error: "Failed to update status. Please try again." };
  }
}
