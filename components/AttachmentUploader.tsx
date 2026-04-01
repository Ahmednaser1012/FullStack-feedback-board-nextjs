"use client";

import { useState } from "react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  onUpload: (url: string) => void;
  existingUrl?: string | null;
};

function isImage(url: string) {
  return /\.(jpg|jpeg|png|gif|webp)$/i.test(url.split("?")[0]);
}

export default function AttachmentUploader({ onUpload, existingUrl }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(existingUrl ?? null);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const json = await res.json();
    setUploading(false);

    if (!res.ok) {
      setError(json.error ?? "Upload failed");
      return;
    }

    setPreview(json.url);
    onUpload(json.url);
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="attachment">Attachment (optional — image or PDF, max 5MB)</Label>
      <Input
        id="attachment"
        type="file"
        accept="image/jpeg,image/png,application/pdf"
        onChange={handleChange}
        disabled={uploading}
      />
      {uploading && <p className="text-xs text-gray-500">Uploading...</p>}
      {error && <p className="text-xs text-red-500">{error}</p>}
      {preview && !uploading && (
        isImage(preview) ? (
          <div className="relative w-full h-48 rounded overflow-hidden border">
            <Image src={preview} alt="preview" fill className="object-cover" sizes="600px" />
          </div>
        ) : (
          <p className="text-xs text-green-600">
            PDF attached:{" "}
            <a href={preview} target="_blank" rel="noopener noreferrer" className="underline">view</a>
          </p>
        )
      )}
    </div>
  );
}
