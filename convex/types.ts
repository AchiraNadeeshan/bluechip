import { Infer } from "convex/values";
import { api } from "./_generated/api";

export type Stock = Infer<typeof api.stocks.list.returns>[number];
