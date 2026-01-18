"use client";

import { Input } from "@/components/atoms/Input";
import { Search } from "lucide-react";

interface SearchBarProps {
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const SearchBar = ({ onChange }: SearchBarProps) => {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
      <Input
        type="text"
        placeholder="Search by symbol or company name..."
        className="pl-10"
        onChange={onChange}
      />
    </div>
  );
};
