import { notFound, redirect } from "next/navigation";
import { postsDb } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";
import EditPostForm from "@/components/EditPostForm";
import type { Category } from "@/types/feedback";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await postsDb.getById(id);
  if (!post) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.id !== post.author_id) redirect("/");

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Edit Post</h1>
      <div className="bg-white border rounded-lg p-6">
        <EditPostForm
          id={id}
          initialData={{
            title: post.title,
            description: post.description,
            category: post.category as Category,
            attachment_url: post.attachment_url,
          }}
        />
      </div>
    </div>
  );
}
