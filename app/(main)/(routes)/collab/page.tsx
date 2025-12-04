"use client";

import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";

const CollabPage = () => {
  return (
    <div className="flex h-full flex-col items-center justify-center space-y-4 p-8">
      <Users className="h-16 w-16 text-purple-500" />
      <h1 className="text-4xl font-bold">NovaCollab</h1>
      <p className="max-w-2xl text-center text-lg text-muted-foreground">
        Real-time collaboration workspace for teams. Work together seamlessly on documents, projects, and ideas.
      </p>
      
      <div className="mt-8 space-y-4">
        <Button size="lg" className="bg-purple-500 hover:bg-purple-600">
          <Users className="mr-2 h-5 w-5" />
          Create Collaboration Space
        </Button>
        
        <div className="mt-8 text-sm text-muted-foreground">
          Coming soon: Shared workspaces, real-time editing, team chat, and more
        </div>
      </div>
    </div>
  );
};

export default CollabPage;
