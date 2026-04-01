import { Suspense } from "react";
import Link from "next/link";
import { postsDb } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";
import type { Category, PostStatus } from "@/types/feedback";
import PostCard from "@/components/PostCard";
import PostFilters from "@/components/PostFilters";
import { Button } from "@/components/ui/button";

const VALID_CATEGORIES: Category[] = ["bug", "feature", "improvement"];
const VALID_STATUSES: PostStatus[] = ["open", "in_progress", "closed"];

export default async function BoardPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; status?: string; sort?: string }>;
}) {
  const params = await searchParams;

  const filters: { category?: string; status?: string; sort?: string } = {};
  if (params.category && VALID_CATEGORIES.includes(params.category as Category)) {
    filters.category = params.category;
  }
  if (params.status && VALID_STATUSES.includes(params.status as PostStatus)) {
    filters.status = params.status;
  }
  if (params.sort === "oldest") filters.sort = "oldest";

  const posts = await postsDb.getAll(filters);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Posts</h1>
          <p className="text-gray-500 mt-1 text-sm">
            {posts.length} {posts.length === 1 ? "post" : "posts"}
          </p>
        </div>
        {user && (
          <Link href="/posts/new">
            <Button size="default" className="gap-2">
              <span className="text-lg leading-none">+</span>
              New Post
            </Button>
          </Link>
        )}
      </div>

      {/* Filters */}
      <Suspense>
        <PostFilters />
      </Suspense>

      {/* Posts list */}
      <div className="mt-6 flex flex-col gap-4">
        {posts.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-lg">No posts yet.</p>
            {user && (
              <Link href="/posts/new" className="mt-3 inline-block text-sm text-blue-600 hover:underline">
                Be the first to submit a post →
              </Link>
            )}
          </div>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.id}
              id={post.id}
              title={post.title}
              category={post.category as Category}
              status={post.status as PostStatus}
              authorName={post.profiles?.username ?? post.profiles?.full_name ?? "Unknown"}
              authorAvatar={post.profiles?.avatar_url}
              createdAt={post.created_at}
              attachmentUrl={post.attachment_url}
            />
          ))
        )}
      </div>
    </div>
  );
}
