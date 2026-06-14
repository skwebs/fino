"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Tag as TagIcon,
  Trash2,
  Pencil,
  MoreVertical,
} from "lucide-react";
import { deleteTagAction } from "@/features/tags/actions";
import Link from "next/link";
import { useState } from "react";

import { Tag } from "@/types";

const USER_ID = "default-user-id";

export default function TagsPage({ tags }: { tags: Tag[] }) {
  const [loading, setLoading] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setConfirmDeleteId(id);
  };

  const executeDelete = async (id: string) => {
    setConfirmDeleteId(null);
    setLoading(id);
    await deleteTagAction(id, USER_ID);
    setLoading(null);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Tags
          </h1>
          <p className="text-slate-500">Add metadata to your transactions.</p>
        </div>
        <Link href="/tags/new">
          <Button className="flex gap-2 min-h-11">
            <Plus size={18} />
            Add Tag
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {tags.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white rounded-xl border border-dashed text-slate-500">
            No tags created yet.
          </div>
        ) : (
          tags.map((tag) => {
            const isMenuOpen = openMenuId === tag.id;
            return (
              <div key={tag.id} className="relative group">
                <Link href={`/tags/${tag.id}`} className="block">
                  <Card className="border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 transition-all cursor-pointer">
                    <CardContent className="p-4 flex items-center justify-between min-h-14 pr-12">
                      <div className="flex items-center gap-2 min-w-0">
                        <TagIcon
                          size={16}
                          className="text-slate-400 shrink-0"
                        />
                        <span className="font-semibold text-slate-900 truncate text-sm">
                          #{tag.name}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>

                {/* Overflow menu */}
                <div className="absolute right-1 top-1/2 -translate-y-1/2 z-10 flex items-center">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setOpenMenuId(isMenuOpen ? null : tag.id);
                    }}
                    aria-label="Tag options"
                    className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                  >
                    <MoreVertical size={18} />
                  </button>

                  {isMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-30 cursor-default"
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          setOpenMenuId(null);
                        }}
                      />

                      <div
                        className="absolute right-2 top-8 w-44 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-45 animate-in fade-in slide-in-from-top-1 duration-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                        }}
                      >
                        <Link href={`/tags/${tag.id}/edit`} className="w-full">
                          <button
                            className="w-full text-left px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2 border-b border-slate-100"
                            onClick={() => setOpenMenuId(null)}
                          >
                            <Pencil size={14} className="text-slate-400" />
                            Edit Tag
                          </button>
                        </Link>
                        <button
                          onClick={() => {
                            setOpenMenuId(null);
                            handleDelete(tag.id);
                          }}
                          disabled={loading === tag.id}
                          className="w-full text-left px-4 py-3 text-sm text-rose-600 hover:bg-rose-50/50 flex items-center gap-2 disabled:opacity-50"
                        >
                          <Trash2 size={14} className="text-rose-400" />
                          Delete Tag
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-xl p-6 animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-semibold text-slate-900">Delete Tag</h3>
            <p className="text-sm text-slate-500 mt-2">
              Are you sure you want to delete this tag? It will be removed from
              all tagged transactions. This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 min-h-11"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => executeDelete(confirmDeleteId)}
                className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 border-0 min-h-11"
              >
                Delete Tag
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
