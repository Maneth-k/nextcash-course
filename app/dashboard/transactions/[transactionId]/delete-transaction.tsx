"use client";

import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { TrashIcon } from "lucide-react";
import { deleteTransaction } from "./actions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";


export default function DeleteTransactionDialog({
  transactionId,
  transactiondate,
}: {
  transactionId:number
  transactiondate:string
}) {
    const router = useRouter();
const handledeleteconfirm=async()=>{
    const result= await deleteTransaction(transactionId);
    if(result?.error){
        toast.error("Error",{
            description:result.message
        })
        return
    }

    toast.success("success",{
        description:"Transaction was deleted"
    })
    const [year,month]=transactiondate.split("-")
    router.push(`/dashboard/transactions?month=${month}&year=${year}`)
}
   return (
     <AlertDialog>
       <AlertDialogTrigger asChild>
         <Button variant={"destructive"} size={"icon"}>
           <TrashIcon />
         </Button>
       </AlertDialogTrigger>
       <AlertDialogContent>
         <AlertDialogTitle>Are you sure?</AlertDialogTitle>
         <AlertDialogDescription>
           this action cannot be undone. this transaction will be deleted!!!
         </AlertDialogDescription>
         <AlertDialogFooter>
           <AlertDialogCancel>Cancel</AlertDialogCancel>
           <Button variant={"destructive"} onClick={handledeleteconfirm}>
             Delete
           </Button>
         </AlertDialogFooter>
       </AlertDialogContent>
     </AlertDialog>
   );
}
