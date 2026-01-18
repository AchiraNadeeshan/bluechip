"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useState } from "react";
import { Input } from "@/components/atoms/Input";
import { Button } from "@/components/atoms/Button";
import { Id } from "../../../convex/_generated/dataModel";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/atoms/Table";

interface StockFormProps {
  initialData?: {
    _id?: Id<"stocks">;
    symbol: string;
    companyName: string;
    currentPrice: number;
    openingPrice: number;
    auctionEndTime: number;
    minBidIncrement: number;
    totalVolume: number;
  };
  onSuccess: () => void;
  onCancel: () => void;
}

const StockForm = ({ initialData, onSuccess, onCancel }: StockFormProps) => {
  const addStock = useMutation(api.stocks.add);
  const editStock = useMutation(api.stocks.edit);

  const [symbol, setSymbol] = useState(initialData?.symbol || "");
  const [companyName, setCompanyName] = useState(initialData?.companyName || "");
  const [currentPrice, setCurrentPrice] = useState(initialData?.currentPrice || 0);
  const [openingPrice, setOpeningPrice] = useState(initialData?.openingPrice || 0);
  const [auctionEndTime, setAuctionEndTime] = useState(initialData?.auctionEndTime || 0);
  const [minBidIncrement, setMinBidIncrement] = useState(initialData?.minBidIncrement || 0);
  const [totalVolume, setTotalVolume] = useState(initialData?.totalVolume || 0);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const stockData = {
      symbol,
      companyName,
      currentPrice,
      openingPrice,
      auctionEndTime,
      minBidIncrement,
      totalVolume,
    };

    try {
      if (initialData?._id) {
        await editStock({ id: initialData._id, updates: stockData });
      } else {
        await addStock(stockData);
      }
      onSuccess();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4 border border-border rounded-md">
      <h3 className="text-xl font-semibold">
        {initialData?._id ? "Edit Stock" : "Add New Stock"}
      </h3>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <Input
        placeholder="Symbol"
        value={symbol}
        onChange={(e) => setSymbol(e.target.value)}
        required
      />
      <Input
        placeholder="Company Name"
        value={companyName}
        onChange={(e) => setCompanyName(e.target.value)}
        required
      />
      <Input
        type="number"
        placeholder="Current Price"
        value={currentPrice}
        onChange={(e) => setCurrentPrice(Number(e.target.value))}
        required
        disabled={!!initialData?._id && initialData.currentPrice !== currentPrice} // Disable if editing and bids exist
      />
      <Input
        type="number"
        placeholder="Opening Price"
        value={openingPrice}
        onChange={(e) => setOpeningPrice(Number(e.target.value))}
        required
        disabled={!!initialData?._id && initialData.openingPrice !== openingPrice} // Disable if editing and bids exist
      />
      <Input
        type="datetime-local"
        placeholder="Auction End Time"
        value={new Date(auctionEndTime).toISOString().slice(0, 16)}
        onChange={(e) => setAuctionEndTime(new Date(e.target.value).getTime())}
        required
      />
      <Input
        type="number"
        placeholder="Min Bid Increment"
        value={minBidIncrement}
        onChange={(e) => setMinBidIncrement(Number(e.target.value))}
        required
      />
      <Input
        type="number"
        placeholder="Total Volume"
        value={totalVolume}
        onChange={(e) => setTotalVolume(Number(e.target.value))}
        required
      />
      <div className="flex gap-2">
        <Button type="submit">
          {initialData?._id ? "Update Stock" : "Create Stock"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
};

export const StockManagement = () => {
  const stocks = useQuery(api.stocks.list);
  const removeStock = useMutation(api.stocks.remove);

  const [editingStock, setEditingStock] = useState<
    StockFormProps["initialData"] | null
  >(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const handleDelete = async (id: Id<"stocks">) => {
    if (confirm("Are you sure you want to delete this stock?")) {
      try {
        await removeStock({ id });
      } catch (error: any) {
        alert(`Error deleting stock: ${error.message}`);
      }
    }
  };

  const handleEdit = (stock: StockFormProps["initialData"]) => {
    setEditingStock(stock);
    setShowAddForm(false);
  };

  const handleFormSuccess = () => {
    setEditingStock(null);
    setShowAddForm(false);
  };

  const handleFormCancel = () => {
    setEditingStock(null);
    setShowAddForm(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <Button onClick={() => setShowAddForm(!showAddForm)} className="max-w-fit">
        {showAddForm ? "Cancel Add Stock" : "Add New Stock"}
      </Button>

      {(showAddForm || editingStock) && (
        <StockForm
          initialData={editingStock || undefined}
          onSuccess={handleFormSuccess}
          onCancel={handleFormCancel}
        />
      )}

      <h2 className="text-2xl font-semibold mt-4">Existing Stocks</h2>
      {!stocks ? (
        <div>Loading stocks...</div>
      ) : stocks.length === 0 ? (
        <div>No stocks found.</div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Symbol</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Current Price</TableHead>
              <TableHead>End Time</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stocks.map((stock) => (
              <TableRow key={stock._id}>
                <TableCell>{stock.symbol}</TableCell>
                <TableCell>{stock.companyName}</TableCell>
                <TableCell>${stock.currentPrice.toFixed(2)}</TableCell>
                <TableCell>{new Date(stock.auctionEndTime).toLocaleString()}</TableCell>
                <TableCell>{stock.auctionStatus}</TableCell>
                <TableCell className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(stock)}>
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(stock._id)}
                  >
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};