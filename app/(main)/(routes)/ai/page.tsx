"use client";

import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAIMenu } from "@/hooks/useAIMenu";

const AIPage = () => {
  const aiMenu = useAIMenu();

  return (
    <div className="flex h-full flex-col items-center justify-center space-y-4 p-8">
      <Sparkles className="h-16 w-16 text-sky-500" />
      <h1 className="text-4xl font-bold">NovaNote AI</h1>
      <p className="max-w-2xl text-center text-lg text-muted-foreground">
        Enhance your productivity with AI-powered features: summarize, rewrite, generate ideas, expand content, and extract key points.
      </p>
      
      <div className="mt-8 space-y-4">
        <Button
          size="lg"
          className="bg-sky-500 hover:bg-sky-600"
          onClick={() => aiMenu.onOpen("Start using AI to enhance your notes...")}
        >
          <Sparkles className="mr-2 h-5 w-5" />
          Try AI Assistant
        </Button>
        
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border p-4">
            <h3 className="font-semibold">✨ Summarize</h3>
            <p className="text-sm text-muted-foreground">Condense long text into key points</p>
          </div>
          <div className="rounded-lg border p-4">
            <h3 className="font-semibold">✍️ Rewrite</h3>
            <p className="text-sm text-muted-foreground">Improve clarity and flow</p>
          </div>
          <div className="rounded-lg border p-4">
            <h3 className="font-semibold">💡 Generate Ideas</h3>
            <p className="text-sm text-muted-foreground">Brainstorm creative suggestions</p>
          </div>
          <div className="rounded-lg border p-4">
            <h3 className="font-semibold">📝 Expand</h3>
            <p className="text-sm text-muted-foreground">Add details and examples</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIPage;
