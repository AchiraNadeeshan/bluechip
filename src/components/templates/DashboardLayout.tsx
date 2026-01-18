"use client";

import { ReactNode } from "react";
import { SignedIn, UserButton } from "@clerk/nextjs";
import { NotificationCenter } from "../organisms/NotificationCenter";
import Link from "next/link";
import { Toaster } from "react-hot-toast";

interface DashboardLayoutProps {
  children: ReactNode;
}

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster position="bottom-right" />
      <header className="border-b border-border p-4 flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold text-primary">
          BlueChip
        </Link>
        <nav className="flex items-center gap-4">
          <SignedIn>
            <NotificationCenter />
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
        </nav>
      </header>
      <main className="container mx-auto p-4">{children}</main>
    </div>
  );
};
