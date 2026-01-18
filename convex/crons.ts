import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.interval(
  "end-auctions",
  { minutes: 1 },
  internal.stocks.endAuctions  // Use the internal API object
);

export default crons;