"use client";

import { Inbox as InboxIcon } from "lucide-react";

const InboxPage = () => {
  return (
    <div className="flex h-full flex-col items-center justify-center space-y-4 p-8">
      <InboxIcon className="h-16 w-16 text-muted-foreground" />
      <h1 className="text-4xl font-bold">Inbox</h1>
      <p className="text-center text-lg text-muted-foreground">
        Your notifications and updates will appear here
      </p>
      <div className="mt-8 text-sm text-muted-foreground">
        Coming soon: Activity feed, mentions, and collaboration updates
      </div>
    </div>
  );
};

export default InboxPage;
