"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { personSchema } from "@/validators";
import { Button } from "@/components/ui/button";
import { createPersonAction } from "@/features/persons/actions";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";

type PersonFormValues = z.infer<typeof personSchema>;

export function PersonForm({ userId }: { userId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<PersonFormValues>({
    resolver: zodResolver(personSchema),
  });

  const onSubmit = async (data: PersonFormValues) => {
    setLoading(true);
    const result = await createPersonAction(userId, data);
    setLoading(false);
    
    if (result.success) {
      router.push("/persons");
    } else {
      alert("Error: " + result.error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium">Name</label>
        <input 
          {...register("name")} 
          placeholder="e.g., Amit Kumar, Rahul Sharma"
          className="w-full p-2 rounded-md border border-slate-200 bg-white"
        />
        {errors.name && <p className="text-xs text-rose-500">{errors.name.message as string}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Phone Number (Optional)</label>
        <input 
          {...register("phoneNumber")} 
          placeholder="+91..."
          className="w-full p-2 rounded-md border border-slate-200 bg-white"
        />
      </div>

      <Button type="submit" disabled={loading} className="w-full py-6">
        {loading ? "Saving..." : "Add Person"}
      </Button>
    </form>
  );
}
