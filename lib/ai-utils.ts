export type AIAction = "summarize" | "rewrite" | "generate" | "expand" | "extract";

// Prompt templates for different AI actions
const prompts: Record<AIAction, (text: string) => string> = {
  summarize: (text: string) =>
    `Summarize the following text concisely, capturing the main points:\n\n${text}`,
  
  rewrite: (text: string) =>
    `Rewrite the following text to improve clarity and flow while maintaining the original meaning:\n\n${text}`,
  
  generate: (text: string) =>
    `Based on the following topic or text, generate 5 creative ideas or suggestions:\n\n${text}`,
  
  expand: (text: string) =>
    `Expand on the following text with more details, examples, and explanations:\n\n${text}`,
  
  extract: (text: string) =>
    `Extract the key points from the following text as a bulleted list:\n\n${text}`,
};

export function getPrompt(action: AIAction, text: string): string {
  return prompts[action](text);
}

export function getActionLabel(action: AIAction): string {
  const labels: Record<AIAction, string> = {
    summarize: "Summarize",
    rewrite: "Rewrite",
    generate: "Generate Ideas",
    expand: "Expand Content",
    extract: "Extract Key Points",
  };
  return labels[action];
}

export function getActionIcon(action: AIAction): string {
  const icons: Record<AIAction, string> = {
    summarize: "✨",
    rewrite: "✍️",
    generate: "💡",
    expand: "📝",
    extract: "🔑",
  };
  return icons[action];
}
