"server only";

import { transactionFormSchema } from "@/components/transaction-form";
import { db } from "@/db";
import { transactionTable } from "@/db/schema";
import { auth } from "@clerk/nextjs/server";
import { asc, eq } from "drizzle-orm";

export async function getTransactionYearsRange() {
  const { userId } = await auth();
  if (!userId) {
    return [];
  }
  const [earliesttransaction] = await db
    .select()
    .from(transactionTable)
    .where(eq(transactionTable.userId, userId))
    .orderBy(asc(transactionTable.transactionDate))
    .limit(1);

    const today=new Date();
    const currentYear = today.getFullYear();
    const earliestYear= earliesttransaction? new Date(earliesttransaction.transactionDate).getFullYear():currentYear;
    const years = Array.from({length:currentYear-earliestYear+1}).map((_,i)=>(currentYear-i))
    return years
}
