"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/templates/DashboardLayout";
import { Button } from "@/components/atoms/Button";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { BiddingHistory } from "@/components/organisms/BiddingHistory";
import { Subscriptions } from "@/components/organisms/Subscriptions";

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState<
    "biddingHistory" | "subscriptions" | "settings" | "statistics"
  >("biddingHistory");

  const currentUser = useQuery(api.users.currentUser);

  if (!currentUser) {
    return (
      <DashboardLayout>
        <div>Loading profile...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <h1 className="text-3xl font-bold mb-6">Your Profile</h1>

      <div className="flex border-b border-border mb-6">
        <Button
          variant={activeTab === "biddingHistory" ? "default" : "ghost"}
          onClick={() => setActiveTab("biddingHistory")}
          className="rounded-b-none"
        >
          Bidding History
        </Button>
        <Button
          variant={activeTab === "subscriptions" ? "default" : "ghost"}
          onClick={() => setActiveTab("subscriptions")}
          className="rounded-b-none"
        >
          Subscriptions
        </Button>
        <Button
          variant={activeTab === "settings" ? "default" : "ghost"}
          onClick={() => setActiveTab("settings")}
          className="rounded-b-none"
        >
          Settings
        </Button>
        <Button
          variant={activeTab === "statistics" ? "default" : "ghost"}
          onClick={() => setActiveTab("statistics")}
          className="rounded-b-none"
        >
          Statistics
        </Button>
      </div>

      <div>
        {activeTab === "biddingHistory" && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Bidding History</h2>
            <BiddingHistory />
          </div>
        )}
        {activeTab === "subscriptions" && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Subscriptions</h2>
            <Subscriptions />
          </div>
        )}
        {activeTab === "settings" && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Settings</h2>
            <Settings />
          </div>
        )}
        {activeTab === "statistics" && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Statistics</h2>
            <Statistics />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;
