"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { tagSchema } from "@/validators";
import { Button } from "@/components/ui/button";
import { createTagAction } from "@/features/tags/actions";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";

type TagFormValues = z.infer<typeof tagSchema>;

export function TagForm({ userId }: { userId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<TagFormValues>({
    resolver: zodResolver(tagSchema),
  });

  const onSubmit = async (data: TagFormValues) => {
    setLoading(true);
    const result = await createTagAction(userId, data);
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

      <Button type="submit" disabled={loading} className="w-full py-6">
        {loading ? "Saving..." : "Create Tag"}
      </Button>
    </form>
  );
}
