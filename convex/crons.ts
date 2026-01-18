import { cronJobs } from "@convex-dev/server";
import { internalMutation, internalQuery } from "./_generated/api";

const crons = cronJobs();

crons.interval(
  "end-auctions", // name of this cron job
  { minutes: 1 }, // every minute
  internalMutation(
    "stocks.endAuctions" // mutation to run
  )
);

export default crons;
