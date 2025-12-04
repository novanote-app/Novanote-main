"use client";

import { use } from "react";
import dynamic from "next/dynamic";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Skeleton } from "@/components/ui/skeleton";

// Dynamic import for Excalidraw wrapper to avoid SSR issues
const ExcalidrawWrapper = dynamic(
  () => import("@/components/draw/excalidraw-wrapper"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-neutral-100 dark:bg-neutral-900">
        <Skeleton className="h-full w-full" />
      </div>
    ),
  }
);

interface DrawingIdPageProps {
  params: Promise<{
    drawingId: Id<"drawings">;
  }>;
}

const DrawingIdPage = ({ params }: DrawingIdPageProps) => {
  const { drawingId } = use(params);
  const drawing = useQuery(api.drawings.getById, { drawingId });

  if (drawing === undefined) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Skeleton className="h-full w-full" />
      </div>
    );
  }

  if (drawing === null) {
    return <div>Drawing not found</div>;
  }

  return (
    <div className="h-full w-full overflow-hidden">
      <ExcalidrawWrapper 
        drawingId={drawing._id} 
        initialData={drawing.content} 
      />
    </div>
  );
};

export default DrawingIdPage;
