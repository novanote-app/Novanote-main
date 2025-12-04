"use client";

import React, { useRef, useState, useEffect } from "react";
import Draggable from "react-draggable";
import TextareaAutosize from "react-textarea-autosize";
import { X, GripVertical } from "lucide-react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { cn } from "@/lib/utils";

interface StickyNoteProps {
  id: Id<"notes">;
  type: string;
  initialX: number;
  initialY: number;
  initialText?: string;
  color: string;
  order: number;
  onDelete: () => void;
  onUpdateOrder: () => void;
  isToolActive: boolean;
}

const StickyNote = ({
  id,
  type,
  initialX,
  initialY,
  initialText,
  color,
  order,
  onDelete,
  onUpdateOrder,
  isToolActive,
}: StickyNoteProps) => {
  const updatePosition = useMutation(api.notes.updatePosition);
  const updateContent = useMutation(api.notes.updateContent);
  const [text, setText] = useState(initialText || "");
  const [isDragging, setIsDragging] = useState(false);
  const nodeRef = useRef(null);

  // Debounce text update
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (text !== initialText) {
        updateContent({ id, text });
      }
    }, 1000);
    return () => clearTimeout(timeoutId);
  }, [text, id, updateContent, initialText]);

  const handleStop = (e: any, data: any) => {
    setIsDragging(false);
    updatePosition({ id, x: data.x, y: data.y });
  };

  const handleStart = () => {
    setIsDragging(true);
    onUpdateOrder();
  };

  const colors: Record<string, string> = {
    yellow: "bg-[#fff9b1]",
    green: "bg-[#dcedc1]",
    blue: "bg-[#d1eaed]",
    pink: "bg-[#ffcdd2]",
    orange: "bg-[#ffe0b2]",
    white: "bg-white border border-neutral-200",
  };

  // Render content based on type
  const renderContent = () => {
    switch (type) {
      case "text":
        return (
          <TextareaAutosize
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type text..."
            className="min-h-[40px] w-auto min-w-[100px] resize-none bg-transparent p-2 text-xl font-medium text-neutral-800 placeholder:text-neutral-400 focus:outline-none"
          />
        );
      case "rect":
      case "circle":
        return (
          <div className="flex h-full w-full items-center justify-center p-4">
             <TextareaAutosize
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Label..."
              className="w-full resize-none bg-transparent text-center text-lg font-medium text-neutral-800 placeholder:text-neutral-500/30 focus:outline-none"
            />
          </div>
        );
      case "note":
      default:
        return (
          <TextareaAutosize
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type something..."
            className="min-h-[150px] w-full resize-none bg-transparent px-4 pb-4 text-lg font-medium text-neutral-800 placeholder:text-neutral-500/50 focus:outline-none"
            maxRows={10}
          />
        );
    }
  };

  const getStyles = () => {
    const baseStyles = "absolute flex flex-col transition-shadow duration-200";
    const bgStyle = colors[color] || colors.yellow;
    
    switch (type) {
      case "text":
        return cn(baseStyles, "w-auto");
      case "rect":
        return cn(baseStyles, bgStyle, "w-48 h-32 rounded-lg shadow-sm border border-black/10");
      case "circle":
        return cn(baseStyles, bgStyle, "w-40 h-40 rounded-full shadow-sm border border-black/10 items-center justify-center");
      case "note":
      default:
        return cn(baseStyles, bgStyle, "w-64 rounded-sm shadow-md hover:shadow-lg");
    }
  };

  return (
    <Draggable
      nodeRef={nodeRef}
      defaultPosition={{ x: initialX, y: initialY }}
      onStart={handleStart}
      onStop={handleStop}
      handle=".drag-handle"
      disabled={isToolActive} // Disable dragging when using a tool
    >
      <div
        ref={nodeRef}
        style={{ zIndex: order }}
        className={cn(
          getStyles(),
          isDragging && "shadow-xl z-50 cursor-grabbing",
        )}
        onClick={(e) => e.stopPropagation()} // Prevent creating new items when clicking existing ones
      >
        {/* Drag Handle & Delete Button - Only show for non-text or when hovering */}
        <div className={cn(
          "drag-handle absolute -top-8 left-0 flex w-full cursor-grab items-center justify-between opacity-0 transition-opacity group-hover:opacity-100",
          (isDragging || type === "note") && "opacity-100 relative top-0 p-2"
        )}>
          <GripVertical className="h-4 w-4 text-neutral-500/50" />
          <div
            role="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="rounded-full p-1 hover:bg-black/10"
          >
            <X className="h-4 w-4 text-neutral-500" />
          </div>
        </div>
        
        {renderContent()}
      </div>
    </Draggable>
  );
};

export default StickyNote;
