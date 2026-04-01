"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deletePost } from "@/actions/feedback";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function DeleteButton({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    setLoading(true);
    try {
      const result = await deletePost(id);
      if (result?.error) {
        toast.error(typeof result.error === "string" ? result.error : "Delete failed");
        setLoading(false);
        setConfirming(false);
        return;
      }
      if (result?.redirectTo) {
        toast.success("Post deleted");
        router.push(result.redirectTo);
      }
    } catch {
      toast.error("Something went wrong");
      setLoading(false);
      setConfirming(false);
    }
  }

  if (confirming) {
    return (
      <div className="flex gap-2">
        <Button variant="destructive" size="sm" onClick={handleDelete} disabled={loading}>
          {loading ? "Deleting..." : "Confirm delete"}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setConfirming(false)} disabled={loading}>
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <Button variant="destructive" size="sm" onClick={() => setConfirming(true)}>
      Delete
    </Button>
  );
}
