"use client";

import { TagRepository } from "@/repositories/tag.repository";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Tag as TagIcon, Trash2 } from "lucide-react";
import { deleteTagAction } from "@/features/tags/actions";
import Link from "next/link";
import { useState } from "react";

import { Tag } from "@/types";

const USER_ID = "default-user-id";

export default function TagsPage({ tags }: { tags: Tag[] }) {
  const [loading, setLoading] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this tag?")) return;
    setLoading(id);
    await deleteTagAction(id, USER_ID);
    setLoading(null);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Tags</h1>
          <p className="text-slate-500">Add metadata to your transactions.</p>
        </div>
        <Link href="/tags/new">
          <Button className="flex gap-2">
            <Plus size={18} />
            Add Tag
          </Button>
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        {tags.length === 0 ? (
          <div className="w-full p-12 text-center bg-white rounded-xl border border-dashed text-slate-500">
            No tags created yet.
          </div>
        ) : (
          tags.map(tag => (
            <div key={tag.id} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-full shadow-sm text-slate-700 font-medium group transition-all hover:border-rose-200">
              <TagIcon size={14} className="text-slate-400" />
              {tag.name}
              <button 
                onClick={() => handleDelete(tag.id)}
                disabled={loading === tag.id}
                className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-400 hover:text-rose-600 transition-all disabled:opacity-50"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
