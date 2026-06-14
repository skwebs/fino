"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { tagSchema } from "@/validators";
import { Button } from "@/components/ui/button";
import { createTagAction, updateTagAction } from "@/features/tags/actions";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { z } from "zod";
import { Tag } from "@/types";

type TagFormValues = z.infer<typeof tagSchema>;

export function TagForm({ 
  userId,
  initialData
}: { 
  userId: string,
  initialData?: Tag
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<TagFormValues>({
    resolver: zodResolver(tagSchema),
    defaultValues: initialData ? {
      name: initialData.name,
    } : undefined
  });

  const handleCancel = () => {
    if (isDirty) {
      if (!confirm("You have unsaved changes. Are you sure you want to discard them?")) {
        return;
      }
    }
    router.back();
  };

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const onSubmit = async (data: TagFormValues) => {
    setLoading(true);
    const result = initialData 
      ? await updateTagAction(initialData.id, userId, data)
      : await createTagAction(userId, data);
    setLoading(false);
    
    if (result.success) {
      router.push("/tags");
    } else {
      alert("Error: " + result.error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium">Tag Name</label>
        <input 
          {...register("name")} 
          placeholder="e.g., Vacation, Medical, Business"
          className="w-full p-2 rounded-md border border-slate-200 bg-white"
        />
        {errors.name && <p className="text-xs text-rose-500">{errors.name.message as string}</p>}
      </div>

      <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-100">
        <Button
          type="button"
          variant="outline"
          onClick={handleCancel}
          className="w-full sm:w-auto min-h-11"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto min-h-11 px-6"
        >
          {loading ? "Saving..." : initialData ? "Save Changes" : "Create Tag"}
        </Button>
      </div>
    </form>
  );
}
