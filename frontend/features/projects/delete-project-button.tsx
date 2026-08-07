"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { projectService } from "@/services";
import { Button } from "@/components/ui/button";

export function DeleteProjectButton({
  projectId,
  projectName,
  redirectTo = "/dashboard",
}: {
  projectId: number;
  projectName: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { getApiToken } = useApiToken();
  const [confirming, setConfirming] = useState(false);

  const mutation = useMutation({
    mutationFn: async () => {
      const token = await getApiToken();
      return projectService.delete(projectId, token!);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      router.push(redirectTo);
    },
  });

  if (confirming) {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/5 p-3">
        <p className="text-sm text-red-400">
          Delete &quot;{projectName}&quot;? This cannot be undone.
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setConfirming(false)}
          disabled={mutation.isPending}
        >
          Cancel
        </Button>
        <Button
          size="sm"
          className="bg-red-600 hover:bg-red-700"
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending}
        >
          {mutation.isPending ? "Deleting…" : "Yes, delete"}
        </Button>
      </div>
    );
  }

  return (
    <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300" onClick={() => setConfirming(true)}>
      <Trash2 className="h-4 w-4" /> Delete project
    </Button>
  );
}
