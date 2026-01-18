"use client";

import { useConvexAuth } from "convex/react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { StockCard } from "../components/organisms/StockCard";
import { SearchBar } from "../components/molecules/SearchBar";
import { useState } from "react";

import { DisplayNameModal } from "../components/auth/DisplayNameModal";
import { DashboardLayout } from "../components/templates/DashboardLayout";

const LandingPage = () => (
  <div className="flex flex-col items-center justify-center min-h-screen">
    <h1 className="text-4xl font-bold mb-8">Welcome to BlueChip</h1>
    <div className="flex gap-4">
      <SignInButton mode="modal">
        <button className="bg-primary text-white px-4 py-2 rounded-md">Sign In</button>
      </SignInButton>
      <SignUpButton mode="modal">
        <button className="bg-secondary text-white px-4 py-2 rounded-md">Sign Up</button>
      </SignUpButton>
    </div>
  </div>
);

const StockListing = () => {
  const stocks = useQuery(api.stocks.list);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "ended" | "scheduled"
  >("active");
  const [sortBy, setSortBy] = useState<
    "price" | "time" | "volume" | "alphabet"
  >("alphabet");

  const sortedAndFilteredStocks = stocks
    ?.filter((stock) => {
      const matchesSearch =
        stock.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stock.companyName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus =
        filterStatus === "all" || stock.auctionStatus === filterStatus;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "price":
          return b.currentPrice - a.currentPrice;
        case "time":
          return a.auctionEndTime - b.auctionEndTime;
        case "volume":
          return b.totalVolume - a.totalVolume;
        case "alphabet":
        default:
          return a.companyName.localeCompare(b.companyName);
      }
    });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <SearchBar onChange={(e) => setSearchTerm(e.target.value)} />
        <div className="flex gap-2">
          <select
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(
                e.target.value as "all" | "active" | "ended" | "scheduled"
              )
            }
            className="bg-background border border-border rounded-md p-2"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="ended">Ended</option>
            <option value="scheduled">Scheduled</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as "price" | "time" | "volume" | "alphabet"
              )
            }
            className="bg-background border border-border rounded-md p-2"
          >
            <option value="alphabet">Alphabetical</option>
            <option value="price">Price</option>
            <option value="time">Time Remaining</option>
            <option value="volume">Volume</option>
          </select>
        </div>
      </div>

      {!stocks ? (
        <div>Loading stocks...</div>
      ) : sortedAndFilteredStocks?.length === 0 ? (
        <div>No stocks found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedAndFilteredStocks?.map((stock) => (
            <StockCard key={stock._id} stock={stock} />
          ))}
        </div>
      )}
    </div>
  );
};

export default function Home() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const currentUser = useQuery(api.users.currentUser);

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <LandingPage />;
  }

  if (isAuthenticated && !currentUser?.displayName) {
    return (
      <DashboardLayout>
        <DisplayNameModal />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <StockListing />
    </DashboardLayout>
  );
}
