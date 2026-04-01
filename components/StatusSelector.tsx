"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updatePostStatus } from "@/actions/feedback";
import type { PostStatus } from "@/types/feedback";
import { toast } from "sonner";

const STATUSES: { value: PostStatus; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "closed", label: "Closed" },
];

export default function StatusSelector({ id, current }: { id: string; current: PostStatus }) {
  const [status, setStatus] = useState<PostStatus>(current);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newStatus = e.target.value as PostStatus;
    setLoading(true);
    const result = await updatePostStatus(id, newStatus);
    setLoading(false);
    if (result?.error) {
      toast.error(typeof result.error === "string" ? result.error : "Update failed");
    } else {
      setStatus(newStatus);
      toast.success("Status updated");
      router.refresh();
    }
  }

  return (
    <select
      value={status}
      onChange={handleChange}
      disabled={loading}
      className="text-sm border rounded-md px-3 py-1.5 bg-white"
    >
      {STATUSES.map((s) => (
        <option key={s.value} value={s.value}>{s.label}</option>
      ))}
    </select>
  );
}
