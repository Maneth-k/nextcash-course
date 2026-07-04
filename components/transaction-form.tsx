"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { addDays, format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { type Category } from "@/types/category";

// 1. Zod Schema
export const transactionFormSchema = z.object({
  transactionType: z.enum(["income", "expense"]),
  categoryId: z.coerce.number().positive("Please select a category"),
  transactionDate: z.coerce
    .date()
    .max(addDays(new Date(), 1), "Transaction date cannot be in the future"),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  description: z
    .string()
    .min(3, "Description must contain at least 3 characters")
    .max(300, "Description must contain a maximum of 300 characters"),
});

// Input = what the form state holds before/during coercion (coerced fields are `unknown`)
// Output = what Zod produces after validation (proper number/Date)
type TransactionFormInput = z.input<typeof transactionFormSchema>;
type TransactionFormOutput = z.output<typeof transactionFormSchema>;

type Props = {
  categories: Category[];
  onSubmit: (data: TransactionFormOutput) => Promise<void>;
  defaultValues?: Partial<TransactionFormInput>;
};

export default function TransactionForm({
  categories,
  onSubmit,
  defaultValues,
}: Props) {
  // 2. Form Initialization
  // Three generics: <Input, Context, Output> — this makes handleSubmit
  // pass the *output* type to onSubmit, so no casting is needed.
  const form = useForm<TransactionFormInput, unknown, TransactionFormOutput>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      amount: 0,
      categoryId: 0,
      description: "",
      transactionDate: new Date(),
      transactionType: "income",
      ...defaultValues,
    },
  });

  // 3. Dynamic Category Filtering
  const transactionType = form.watch("transactionType");
  const filteredCategories = categories.filter(
    (category) => category.type === transactionType,
  );

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      {/* TOP GRID (2 Columns) */}
      <fieldset
        disabled={form.formState.isSubmitting}
        className="grid grid-cols-2 gap-y-5 gap-x-2 items-start"
      >
        {/* TRANSACTION TYPE */}
        <Controller
          name="transactionType"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Transaction Type</FieldLabel>
              <Select
                value={field.value}
                onValueChange={(newValue) => {
                  field.onChange(newValue);
                  form.setValue("categoryId", 0); // Reset category on type change
                }}
              >
                <SelectTrigger aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* CATEGORY SELECTOR */}
        <Controller
          name="categoryId"
          control={form.control}
          render={({ field, fieldState }) => {
            // Input type is `unknown` for coerced fields; we know the form
            // state actually holds a number here.
            const categoryValue = field.value as number;
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Category</FieldLabel>
                <Select
                  value={categoryValue ? categoryValue.toString() : ""}
                  onValueChange={(val) => field.onChange(val ? Number(val) : 0)}
                >
                  <SelectTrigger aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredCategories.map((category) => (
                      <SelectItem
                        key={category.id}
                        value={category.id.toString()}
                      >
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            );
          }}
        />

        {/* DATE PICKER */}
        <Controller
          name="transactionDate"
          control={form.control}
          render={({ field, fieldState }) => {
            // Form state holds a real Date (from defaultValues / Calendar onSelect)
            const dateValue = field.value as Date | undefined;
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Transaction Date</FieldLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !dateValue && "text-muted-foreground",
                      )}
                      aria-invalid={fieldState.invalid}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateValue ? (
                        format(dateValue, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={dateValue}
                      onSelect={field.onChange}
                      
                      disabled={{ after: new Date() }}
                    />
                  </PopoverContent>
                </Popover>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            );
          }}
        />

        {/* AMOUNT */}
        <Controller
          name="amount"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Amount</FieldLabel>
              <Input
                {...field}
                value={field.value as number | string}
                id={field.name}
                type="number"
                aria-invalid={fieldState.invalid}
                placeholder="0.00"
                onChange={(e) => field.onChange(e.target.value)}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </fieldset>

      {/* BOTTOM SECTION (1 Column) */}
      <fieldset
        disabled={form.formState.isSubmitting}
        className="mt-5 flex flex-col gap-5"
      >
        {/* DESCRIPTION */}
        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Description</FieldLabel>
              <Input
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder="Groceries, Rent, Salary..."
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Button type="submit">Submit</Button>
      </fieldset>
    </form>
  );
}
