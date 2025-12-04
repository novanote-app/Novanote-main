"use client";

import { useState } from "react";
import { useAIMenu } from "@/hooks/useAIMenu";
import { AIAction, getActionLabel, getActionIcon } from "@/lib/ai-utils";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Copy, Check } from "lucide-react";

export const AIModal = () => {
  const aiMenu = useAIMenu();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);
  const [currentAction, setCurrentAction] = useState<AIAction | null>(null);

  const handleAIAction = async (action: AIAction) => {
    setCurrentAction(action);
    setLoading(true);
    setResult("");
    setCopied(false);

    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action,
          text: aiMenu.selectedText,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate AI response");
      }

      setResult(data.result);
      toast.success(`${getActionLabel(action)} completed!`);
    } catch (error: any) {
      console.error("AI Error:", error);
      toast.error(error.message || "Failed to generate AI response");
      setResult("");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = () => {
    aiMenu.onClose();
    setResult("");
    setCurrentAction(null);
    setCopied(false);
  };

  const actions: AIAction[] = ["summarize", "rewrite", "generate", "expand", "extract"];

  return (
    <Dialog open={aiMenu.isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>AI Assistant</DialogTitle>
          <DialogDescription>
            {result
              ? `Result from ${currentAction ? getActionLabel(currentAction) : "AI"}`
              : "Choose an AI action to perform on your selected text"}
          </DialogDescription>
        </DialogHeader>

        {!result && !loading && (
          <div className="grid grid-cols-2 gap-3 py-4">
            {actions.map((action) => (
              <Button
                key={action}
                variant="outline"
                className="h-auto flex-col items-start gap-2 p-4 hover:bg-accent"
                onClick={() => handleAIAction(action)}
              >
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{getActionIcon(action)}</span>
                  <span className="font-semibold">{getActionLabel(action)}</span>
                </div>
              </Button>
            ))}
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-12 gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">
              Generating {currentAction ? getActionLabel(currentAction).toLowerCase() : "response"}...
            </p>
          </div>
        )}

        {result && !loading && (
          <div className="space-y-4">
            <div className="rounded-lg border bg-muted/50 p-4">
              <p className="whitespace-pre-wrap text-sm">{result}</p>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          {result && !loading && (
            <>
              <Button variant="outline" onClick={handleCopy}>
                {copied ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={() => setResult("")}>
                Try Another Action
              </Button>
            </>
          )}
          <Button variant={result ? "default" : "outline"} onClick={handleClose}>
            {result ? "Done" : "Cancel"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
