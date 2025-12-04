"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Home as HomeIcon, Sparkles, FileText, Users } from "lucide-react";

const HomePage = () => {
  const router = useRouter();

  return (
    <div className="flex h-full flex-col items-center justify-center space-y-4 p-8">
      <HomeIcon className="h-16 w-16 text-muted-foreground" />
      <h1 className="text-4xl font-bold">Welcome to NovaNote</h1>
      <p className="text-center text-lg text-muted-foreground">
        Your unified workspace for notes, collaboration, and creativity
      </p>
      
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Button
          variant="outline"
          className="h-32 flex-col gap-2"
          onClick={() => router.push("/documents")}
        >
          <FileText className="h-8 w-8" />
          <span>My Notes</span>
        </Button>
        
        <Button
          variant="outline"
          className="h-32 flex-col gap-2"
          onClick={() => router.push("/ai")}
        >
          <Sparkles className="h-8 w-8" />
          <span>NovaNote AI</span>
        </Button>
        
        <Button
          variant="outline"
          className="h-32 flex-col gap-2"
          onClick={() => router.push("/collab")}
        >
          <Users className="h-8 w-8" />
          <span>NovaCollab</span>
        </Button>
      </div>
    </div>
  );
};

export default HomePage;
