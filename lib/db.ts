import { createClient } from "@supabase/supabase-js";

// Admin client — uses service role key, bypasses RLS for server-side operations
// RLS is still enforced at the DB level for direct client calls
export const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// ─── Types ────────────────────────────────────────────────────────────────────

export type Profile = {
  id: string;
  username: string;
  full_name: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Post = {
  id: string;
  title: string;
  description: string;
  category: "bug" | "feature" | "improvement";
  status: "open" | "in_progress" | "closed";
  attachment_url: string | null;
  author_id: string;
  created_at: string;
  updated_at: string;
};

export type PostWithProfile = Post & { profiles: Profile | null };

type CreatePostData = {
  title: string;
  description: string;
  category: string;
  status: string;
  author_id: string;
  attachment_url: string | null;
};

type UpdatePostData = {
  title?: string;
  description?: string;
  category?: string;
  status?: string;
  attachment_url?: string | null;
};

// ─── Posts ────────────────────────────────────────────────────────────────────

export const postsDb = {
  async getAll(filters: { category?: string; status?: string; sort?: string } = {}) {
    let query = db.from("posts").select("*, profiles(*)");
    if (filters.category) query = query.eq("category", filters.category);
    if (filters.status) query = query.eq("status", filters.status);
    const ascending = filters.sort === "oldest";
    query = query.order("created_at", { ascending });
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as PostWithProfile[];
  },

  async getById(id: string) {
    const { data, error } = await db
      .from("posts")
      .select("*, profiles(*)")
      .eq("id", id)
      .single();
    if (error || !data) return null;
    return data as PostWithProfile;
  },

  async create(data: CreatePostData) {
    const { data: post, error } = await db
      .from("posts")
      .insert(data)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return post as Post;
  },

  async update(id: string, data: UpdatePostData) {
    const { error } = await db.from("posts").update(data).eq("id", id);
    if (error) throw new Error(error.message);
  },

  async delete(id: string) {
    const { error } = await db.from("posts").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },
};

// ─── Profiles ─────────────────────────────────────────────────────────────────

export const profilesDb = {
  async upsert(profile: {
    id: string;
    username: string;
    full_name: string;
    avatar_url?: string | null;
  }) {
    const { error } = await db
      .from("profiles")
      .upsert(profile, { onConflict: "id" });
    if (error) throw new Error(error.message);
  },

  async getById(id: string) {
    const { data } = await db
      .from("profiles")
      .select("*")
      .eq("id", id)
      .single();
    return data as Profile | null;
  },
};
