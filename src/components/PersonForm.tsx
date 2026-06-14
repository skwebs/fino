"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { personSchema } from "@/validators";
import { Button } from "@/components/ui/button";
import { createPersonAction, updatePersonAction } from "@/features/persons/actions";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { z } from "zod";
import { Person } from "@/types";

type PersonFormValues = z.infer<typeof personSchema>;

export function PersonForm({ 
  userId,
  initialData
}: { 
  userId: string,
  initialData?: Person
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<PersonFormValues>({
    resolver: zodResolver(personSchema),
    defaultValues: initialData ? {
      name: initialData.name,
      phoneNumber: initialData.phoneNumber || "",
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

  const onSubmit = async (data: PersonFormValues) => {
    setLoading(true);
    const result = initialData 
      ? await updatePersonAction(initialData.id, userId, data)
      : await createPersonAction(userId, data);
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
          {loading ? "Saving..." : initialData ? "Save Changes" : "Add Person"}
        </Button>
      </div>
    </form>
  );
}
