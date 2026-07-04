"use client";

import TransactionForm, {
  transactionFormSchema,
} from "@/components/transaction-form";
import { type Category } from "@/types/category";
import { z } from "zod";
import { createTransaction } from "./actions";
import { format } from "date-fns";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
export default function NewTransactionForm({
  categories,
}: {
  categories: Category[];
}) {

    const router = useRouter();
  const handlesubmit = async (data: z.infer<typeof transactionFormSchema>) => {
    const results = await createTransaction({
      amount: data.amount,
      transactionDate: format(data.transactionDate, "yyyy-MM-dd"),
      categoryId: data.categoryId,
      description: data.description,
    });

    if (results.error) {
      toast.error("Error", {
        description: results.message,
      });
      return;
    }
    console.log(results.id)
    toast.success("Transaction Created",{
        className:"bg-green-500 text-white"
    })
    router.push(`/dashboard/transactions?month=${data.transactionDate.getMonth()+1}&year=${data.transactionDate.getFullYear()}`)
  };
  return <TransactionForm categories={categories} onSubmit={handlesubmit} />;
}
