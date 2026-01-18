"use client";

import { ReactNode } from "react";
import { SignedIn, UserButton } from "@clerk/nextjs";
import { NotificationCenter } from "../organisms/NotificationCenter";
import Link from "next/link";

interface AdminLayoutProps {
  children: ReactNode;
}

export const AdminLayout = ({ children }: AdminLayoutProps) => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border p-4 flex items-center justify-between">
        <Link href="/admin" className="text-2xl font-bold text-primary">
          BlueChip Admin
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/" className="text-muted-foreground hover:text-foreground">
            View Site
          </Link>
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
