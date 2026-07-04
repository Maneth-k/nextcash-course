
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { getCategories } from "@/data/getCategories";
import { getTransaction } from "@/data/getTransaction";
import { notFound } from "next/navigation";
import EditTransactionForm from "./edit-transaction-form";
import DeleteTransactionDialog from "./delete-transaction";

export default async function EditTransactionPage({
  params,
}: {
  params: Promise<{ transactionId: string }>;
}) {

const categories = await getCategories();

  const paramsValues = await params;

  const transactionId = Number(paramsValues.transactionId);

  if (isNaN(transactionId)) {
notFound()  }
  const transaction = await getTransaction(transactionId);
if(!transaction){
    notFound();
}
  return (
    <div className="max-w-screen-xl py-10 px-4">
     
      <Card className="mt-4 ">
        <CardHeader>
          <CardTitle className="flex justify-between">
            <span>Edit Transaction</span>
            <DeleteTransactionDialog  transactionId={transaction.id} transactiondate={transaction.transactionDate}/>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <EditTransactionForm
            transaction={transaction}
            categories={categories}
          />
        </CardContent>
      </Card>
    </div>
  );
}
