"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import {
  MousePointer2,
  StickyNote as StickyIcon,
  Type,
  Square,
  Circle,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import StickyNote from "./sticky-note";
import Info from "./info";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface StickyBoardProps {
  boardId: Id<"boards">;
}

type Tool = "select" | "note" | "text" | "rect" | "circle";

const StickyBoard = ({ boardId }: StickyBoardProps) => {
  const notes = useQuery(api.notes.get, { boardId });
  const insertLayer = useMutation(api.notes.insertLayer);
  const deleteLayer = useMutation(api.notes.deleteLayer);
  const updateOrder = useMutation(api.notes.updateOrder);

  const [activeTool, setActiveTool] = useState<Tool>("select");
  const [selectedColor, setSelectedColor] = useState<string>("yellow");

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (activeTool === "select") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    insertLayer({
      boardId,
      type: activeTool,
      x: x - 100,
      y: y - 50,
      text: activeTool === "text" ? "Type here..." : "",
      color: selectedColor,
      order: Date.now(),
      width: activeTool === "note" ? 256 : 200,
      height: activeTool === "note" ? 256 : 100,
    });
  };

  const handleUpdateOrder = (id: Id<"notes">) => {
    updateOrder({ id, order: Date.now() });
  };

  const colors = [
    { name: "yellow", value: "#fff9b1" },
    { name: "green", value: "#dcedc1" },
    { name: "blue", value: "#d1eaed" },
    { name: "pink", value: "#ffcdd2" },
    { name: "orange", value: "#ffe0b2" },
    { name: "white", value: "#ffffff" },
  ];

  if (!notes) {
    return <div className="h-full w-full bg-[#f0f2f5]" />;
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-neutral-800 bg-[radial-gradient(#4b5563_1px,transparent_1px)] [background-size:16px_16px]">
      {/* Info Bar */}
      <Info boardId={boardId} />

      {/* Left Toolbar */}
      <div className="absolute left-4 top-1/2 z-50 flex -translate-y-1/2 flex-col gap-2 rounded-lg border bg-white p-2 shadow-lg">
        <Button
          onClick={() => setActiveTool("select")}
          size="icon"
          variant={activeTool === "select" ? "default" : "ghost"}
          className="h-10 w-10"
          title="Select (V)"
        >
          <MousePointer2 className="h-5 w-5" />
        </Button>
        <Button
          onClick={() => setActiveTool("note")}
          size="icon"
          variant={activeTool === "note" ? "default" : "ghost"}
          className="h-10 w-10"
          title="Sticky Note (N)"
        >
          <StickyIcon className="h-5 w-5" />
        </Button>
        <Button
          onClick={() => setActiveTool("text")}
          size="icon"
          variant={activeTool === "text" ? "default" : "ghost"}
          className="h-10 w-10"
          title="Text (T)"
        >
          <Type className="h-5 w-5" />
        </Button>
        <Button
          onClick={() => setActiveTool("rect")}
          size="icon"
          variant={activeTool === "rect" ? "default" : "ghost"}
          className="h-10 w-10"
          title="Rectangle (R)"
        >
          <Square className="h-5 w-5" />
        </Button>
        <Button
          onClick={() => setActiveTool("circle")}
          size="icon"
          variant={activeTool === "circle" ? "default" : "ghost"}
          className="h-10 w-10"
          title="Circle (C)"
        >
          <Circle className="h-5 w-5" />
        </Button>
        <div className="my-2 h-px w-full bg-neutral-200" />
        <div className="flex flex-col items-center gap-2">
          {colors.map((color) => (
            <button
              key={color.name}
              onClick={() => setSelectedColor(color.name)}
              className={cn(
                "h-6 w-6 rounded-full border border-neutral-200 transition-transform hover:scale-110",
                selectedColor === color.name && "ring-2 ring-neutral-400 ring-offset-1"
              )}
              style={{ backgroundColor: color.value }}
              title={color.name}
            />
          ))}
        </div>
      </div>

      {/* Canvas Area */}
      <div
        className={cn(
          "h-full w-full",
          activeTool !== "select" && "cursor-crosshair"
        )}
        onClick={handleCanvasClick}
      >
        {notes.map((note) => (
          <StickyNote
            key={note._id}
            id={note._id}
            type={note.type || "note"}
            initialX={note.x ?? 0}
            initialY={note.y ?? 0}
            initialText={note.text ?? ""}
            color={note.color ?? "yellow"}
            order={note.order ?? 0}
            onDelete={() => deleteLayer({ id: note._id })}
            onUpdateOrder={() => handleUpdateOrder(note._id)}
            isToolActive={activeTool !== "select"}
          />
        ))}
      </div>
    </div>
  );
};

export default StickyBoard;
