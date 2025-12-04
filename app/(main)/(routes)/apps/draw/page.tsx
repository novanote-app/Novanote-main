"use client";

import { useMutation, useQuery } from "convex/react";
import { Plus, Trash, Palette } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { formatDistance } from "date-fns";

import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const NovaDrawPage = () => {
  const router = useRouter();
  const drawings = useQuery(api.drawings.get);
  const create = useMutation(api.drawings.create);
  const remove = useMutation(api.drawings.remove);

  const handleCreate = () => {
    const promise = create({
      title: "Untitled Drawing",
      content: JSON.stringify({ elements: [], appState: {} }),
    }).then((drawingId) => {
      router.push(`/apps/draw/${drawingId}`);
    });

    toast.promise(promise, {
      loading: "Creating new drawing...",
      success: "New drawing created!",
      error: "Failed to create drawing.",
    });
  };

  const handleRemove = (drawingId: any) => {
    const promise = remove({ id: drawingId });

    toast.promise(promise, {
      loading: "Deleting drawing...",
      success: "Drawing deleted!",
      error: "Failed to delete drawing.",
    });
  };

  if (drawings === undefined) {
    return (
      <div className="flex h-full flex-col p-8">
        <div className="mb-8 flex items-center justify-between">
          <div className="space-y-1">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          <Skeleton className="h-48 rounded-lg" />
          <Skeleton className="h-48 rounded-lg" />
          <Skeleton className="h-48 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Palette className="h-8 w-8 text-pink-500" />
            NovaDraw
          </h1>
          <p className="text-muted-foreground">
            Create and manage your drawings and diagrams
          </p>
        </div>
        <Button onClick={handleCreate} className="bg-pink-500 hover:bg-pink-600">
          <Plus className="mr-2 h-4 w-4" />
          New Drawing
        </Button>
      </div>

      {drawings.length === 0 ? (
        <div className="flex h-[50vh] flex-col items-center justify-center space-y-4">
          <Palette className="h-20 w-20 text-muted-foreground/20" />
          <h2 className="text-xl font-semibold text-muted-foreground">
            No drawings yet
          </h2>
          <Button onClick={handleCreate} variant="outline">
            Create your first drawing
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {drawings.map((drawing) => (
            <div
              key={drawing._id}
              className="group relative flex aspect-video cursor-pointer flex-col justify-between overflow-hidden rounded-lg border bg-secondary/50 p-4 transition hover:border-pink-500/50 hover:shadow-md"
              onClick={() => router.push(`/apps/draw/${drawing._id}`)}
            >
              <div className="flex items-start justify-between">
                <div className="truncate font-semibold">{drawing.title}</div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <div
                      role="button"
                      onClick={(e) => e.stopPropagation()}
                      className="rounded-sm p-1 text-muted-foreground opacity-0 hover:bg-neutral-200 group-hover:opacity-100 dark:hover:bg-neutral-700"
                    >
                      <Trash className="h-4 w-4" />
                    </div>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete
                        your drawing.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel onClick={(e) => e.stopPropagation()}>
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemove(drawing._id);
                        }}
                        className="bg-red-500 hover:bg-red-600"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{formatDistance(new Date(drawing._creationTime), new Date(), { addSuffix: true })}</span>
              </div>
              <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-pink-500 to-purple-500 opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NovaDrawPage;
