import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getRecentTransactions } from '@/data/getRecentTransactions';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import numeral from 'numeral';
import { format } from 'date-fns';
import { PencilIcon } from 'lucide-react';

const RecentTransactions = async() => {
    const transactions = await getRecentTransactions();
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex justify-between">
          <span>Recent Transactions</span>
          <div className="flex gap-2">
            <Button asChild variant={"outline"}>
              <Link href={"/dashboard/transactions"}>View All</Link>
            </Button>
            <Button>
              <Link href={"/dashboard/transactions/new"}></Link>
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!transactions?.length && (
          <p className="text-center py-10 test-lg text-muted-foreground">
            {" "}
            You have no transactions yet:(
          </p>
        )}
        {transactions?.length && (
          <Table className="mt-4">
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transactions) => (
                <TableRow key={transactions.id}>
                  <TableCell>
                    {format(transactions.transactionDate, "do MMM yyyy")}
                  </TableCell>
                  <TableCell>{transactions.description}</TableCell>
                  <TableCell className="capitalize">
                    <Badge
                      className={
                        transactions.transactionType === "income"
                          ? "bg-lime-500"
                          : "bg-orange-500"
                      }
                    >
                      {transactions.transactionType}
                    </Badge>
                  </TableCell>
                  <TableCell>{transactions.category}</TableCell>
                  <TableCell>
                    {numeral(transactions.amount).format("0,0[.]00")}
                  </TableCell>
                 
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

export default RecentTransactions;
