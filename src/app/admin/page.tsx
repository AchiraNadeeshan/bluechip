"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { AdminLayout } from "@/components/templates/AdminLayout";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { StockManagement } from "@/components/organisms/StockManagement";
import { SystemReset } from "@/components/organisms/SystemReset";
import { AdminAnalytics } from "@/components/organisms/AdminAnalytics";

const AdminPage = () => {
  const isAdmin = useQuery(api.users.isAdmin);
  const router = useRouter();

  useEffect(() => {
    if (isAdmin === false) {
      router.push("/");
    }
  }, [isAdmin, router]);

  if (isAdmin === undefined) {
    return (
      <AdminLayout>
        <div>Loading admin status...</div>
      </AdminLayout>
    );
  }

  if (isAdmin === false) {
    return null; // Redirecting
  }

  return (
    <AdminLayout>
      <h1 className="text-3xl font-bold mb-6">Admin Panel</h1>
      <div className="flex flex-col gap-6">
        <AdminAnalytics />
        <StockManagement />
        <SystemReset />
      </div>
    </AdminLayout>
  );
};

export default AdminPage;
