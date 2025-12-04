"use client";

import { useEffect, useState, useCallback } from "react";
import { Excalidraw, MainMenu, WelcomeScreen } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useTheme } from "next-themes";

interface ExcalidrawWrapperProps {
  drawingId: Id<"drawings">;
  initialData: string;
}

const ExcalidrawWrapper = ({
  drawingId,
  initialData,
}: ExcalidrawWrapperProps) => {
  const { resolvedTheme } = useTheme();
  const update = useMutation(api.drawings.update);
  const [excalidrawAPI, setExcalidrawAPI] = useState<any>(null);

  // Debounce save function with 2 second delay
  useEffect(() => {
    if (!excalidrawAPI) return;

    const interval = setInterval(() => {
      const elements = excalidrawAPI.getSceneElements();
      const appState = excalidrawAPI.getAppState();
      
      // Only save if there are changes (this is a simplified check)
      // In a real app we'd compare with last saved state
      if (elements.length > 0) {
        const content = JSON.stringify({
          elements,
          appState: {
            ...appState,
            collaborators: [],
          },
        });
        
        update({
          id: drawingId,
          content,
        });
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [excalidrawAPI, drawingId, update]);

  return (
    <div className="absolute inset-0 h-full w-full z-0">
      <Excalidraw
        theme={resolvedTheme === "dark" ? "dark" : "light"}
        initialData={{
          ...JSON.parse(initialData),
          scrollToContent: true,
        }}
        name="NovaDraw"
        excalidrawAPI={(api) => setExcalidrawAPI(api)}
        UIOptions={{
          canvasActions: {
            saveToActiveFile: false,
            loadScene: false,
            export: { saveFileToDisk: true },
            toggleTheme: false,
          },
        }}
      >
        <MainMenu>
          <MainMenu.DefaultItems.Export />
          <MainMenu.DefaultItems.SaveAsImage />
          <MainMenu.DefaultItems.ClearCanvas />
          <MainMenu.DefaultItems.Help />
          <MainMenu.DefaultItems.ChangeCanvasBackground />
        </MainMenu>
      </Excalidraw>
    </div>
  );
};

export default ExcalidrawWrapper;
