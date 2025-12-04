"use client";

import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

const TemplatesPage = () => {
  const templates = [
    { name: "Meeting Notes", icon: "📝", description: "Structured meeting documentation" },
    { name: "Project Plan", icon: "📊", description: "Comprehensive project planning" },
    { name: "Daily Journal", icon: "📔", description: "Personal daily reflections" },
    { name: "Task List", icon: "✅", description: "Organized task management" },
    { name: "Research Notes", icon: "🔬", description: "Academic research documentation" },
    { name: "Book Summary", icon: "📚", description: "Book notes and insights" },
  ];

  return (
    <div className="h-full overflow-y-auto p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <FileText className="mb-4 h-12 w-12 text-muted-foreground" />
          <h1 className="text-4xl font-bold">Templates</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Start with pre-built templates to boost your productivity
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <div
              key={template.name}
              className="cursor-pointer rounded-lg border p-6 transition hover:border-primary hover:shadow-md"
            >
              <div className="mb-2 text-4xl">{template.icon}</div>
              <h3 className="font-semibold">{template.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{template.description}</p>
              <Button variant="ghost" size="sm" className="mt-4 w-full">
                Use Template
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TemplatesPage;
