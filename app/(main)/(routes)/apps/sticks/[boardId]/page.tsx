"use client";

import { use } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Skeleton } from "@/components/ui/skeleton";
import { Canvas } from "@/components/sticks/canvas";

interface BoardIdPageProps {
  params: Promise<{
    boardId: Id<"boards">;
  }>;
}

const BoardIdPage = ({ params }: BoardIdPageProps) => {
  const { boardId } = use(params);
  const board = useQuery(api.boards.getById, { boardId });

  if (board === undefined) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-neutral-100">
        <Skeleton className="h-full w-full" />
      </div>
    );
  }

  if (board === null) {
    return <div className="flex h-full w-full items-center justify-center">Board not found</div>;
  }

  return (
    <div className="fixed inset-0 z-[999]">
      <Canvas boardId={board._id} />
    </div>
  );
};

export default BoardIdPage;
