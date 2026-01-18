"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";

export const DisplayNameModal = () => {
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const setDisplayNameMutation = useMutation(api.users.updateDisplayName);

  const validateDisplayName = (name: string) => {
    if (name.length < 3 || name.length > 20) {
      return "Display name must be between 3 and 20 characters.";
    }
    if (!/^[a-zA-Z0-9_]+$/.test(name)) {
      return "Display name can only contain letters, numbers, and underscores.";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateDisplayName(displayName);
    if (validationError) {
      setError(validationError);
      return;
    }
    try {
      await setDisplayNameMutation({ displayName });
    } catch (err: any) {
      setError(err.data?.message || "An error occurred.");
    }
  };

  const validationError = validateDisplayName(displayName);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-card p-8 rounded-lg">
        <h2 className="text-2xl font-bold mb-4">Set Your Display Name</h2>
        <p className="text-sm text-gray-400 mb-4">
          ⚠️ DO NOT use your real name - this will be visible in order books and bid history.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            value={displayName}
            onChange={(e) => {
              setDisplayName(e.target.value);
              setError(null);
            }}
            className="bg-background border border-border rounded-md p-2"
            placeholder="Enter your display name"
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            className="bg-primary text-white px-4 py-2 rounded-md disabled:bg-gray-500"
            disabled={!!validationError}
          >
            Save
          </button>
        </form>
      </div>
    </div>
  );
};
