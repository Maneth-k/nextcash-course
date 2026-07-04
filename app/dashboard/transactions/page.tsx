import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getTransactionByMonth } from "@/data/getTransactionsByMonth";
import { format } from "date-fns";
import { Pencil, PencilIcon } from "lucide-react";
import Link from "next/link";
import z from "zod";
import numeral from "numeral";
import { Badge } from "@/components/ui/badge";
import Filters from "./filters";
import { getTransactionYearsRange } from "@/data/getTrabsactionYears";
const today = new Date();

const searchSchema = z.object({
  year: z.coerce
    .number()
    .min(today.getFullYear() - 100)
    .max(today.getFullYear() + 1)
    .catch(today.getFullYear()),
  month: z.coerce
    .number()
    .min(1)
    .max(12)
    .catch(today.getMonth() + 1),
});

const TransactionPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ year?: string; month?: string }>;
}) => {
  const { year, month } = searchSchema.parse(await searchParams);

  const yearsrange = await getTransactionYearsRange()

  const selectedDate = new Date(year, month - 1, 1);
  const transactions = await getTransactionByMonth({ month, year });
  console.log(transactions);
  return (
    <div className="max-w-screen-xl py-10 px-4">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={"/dashboard"}>Dashboard</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Transaction</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Card className="mt-4 ">
        <CardHeader>
          <CardTitle className="flex justify-between">
            <span>{format(selectedDate, "MMM yyyy")} Transactions</span>
            <div><Filters year={year} month={month} yearsRange={yearsrange}/></div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href={"/dashboard/transactions/new"}>New Transaction</Link>
          </Button>
          {!transactions?.length && (
            <p className="text-center py-10 test-lg text-muted-foreground">
              {" "}
              there is no transactions for this month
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
                    <TableCell className="text-right">
                      <Button
                        variant={"outline"}
                        asChild
                        size={"icon"}
                        aria-label="Edit transaction"
                      >
                        <Link
                          href={`/dashboard/transactions/${transactions.id}`}
                        >
                          <PencilIcon />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TransactionPage;
