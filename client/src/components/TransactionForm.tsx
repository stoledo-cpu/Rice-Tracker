import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCreateTransaction, useUpdateTransaction } from "@/hooks/use-transactions";
import { Plus, ArrowDownToLine, ArrowUpFromLine, Edit2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { type Transaction } from "@shared/schema";

// Fixed shares as requested
const FIXED_SHARES = {
  bea: 0.428,
  steven: 0.286,
  pm: 0.286
};

// Schema for form validation
const formSchema = z.object({
  type: z.enum(["IN", "OUT"]),
  date: z.string(),
  description: z.enum(["5kg", "10kg", "25kg", "50kg"]),
  quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
  unitPrice: z.coerce.number().min(0, "Price cannot be negative"),
  costPerUnit: z.coerce.number().optional(), // Needed for profit calc on OUT
  shareBea: z.coerce.number().optional(),
  shareSteven: z.coerce.number().optional(),
  sharePM: z.coerce.number().optional(),
  remarks: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface TransactionFormProps {
  transaction?: Transaction;
}

export function TransactionForm({ transaction }: TransactionFormProps) {
  const [open, setOpen] = useState(false);
  const { mutateAsync: createTransaction, isPending: isCreating } = useCreateTransaction();
  const { mutateAsync: updateTransaction, isPending: isUpdating } = useUpdateTransaction();
  const isPending = isCreating || isUpdating;
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: transaction ? {
      type: transaction.quantityIn > 0 ? "IN" : "OUT",
      date: new Date(transaction.date).toISOString().split('T')[0],
      quantity: transaction.quantityIn > 0 ? transaction.quantityIn : transaction.quantityOut,
      unitPrice: transaction.quantityIn > 0 ? Number(transaction.costPerUnit) : Number(transaction.pricePerUnit),
      costPerUnit: Number(transaction.costPerUnit),
      shareBea: Number(transaction.shareBea),
      shareSteven: Number(transaction.shareSteven),
      sharePM: Number(transaction.sharePM),
      description: transaction.description as any,
      remarks: transaction.remarks || "",
    } : {
      type: "OUT",
      date: new Date().toISOString().split('T')[0],
      quantity: 1,
      unitPrice: 0,
      costPerUnit: 0,
      shareBea: 0,
      shareSteven: 0,
      sharePM: 0,
      description: "25kg",
      remarks: "",
    },
  });

  const type = form.watch("type");
  const quantity = form.watch("quantity");
  const unitPrice = form.watch("unitPrice");
  const costPerUnit = form.watch("costPerUnit") || 0;

  // Computed values for display
  const totalAmount = quantity * unitPrice;
  const potentialProfit = type === "OUT" ? (unitPrice - costPerUnit) * quantity : 0;

  // Auto-calculate fixed shares
  useEffect(() => {
    if (type === "OUT") {
      // Bea: ₱150 x Quantity
      // Steven: ₱100 x Quantity
      // PM: ₱100 x Quantity
      form.setValue("shareBea", 150 * quantity);
      form.setValue("shareSteven", 100 * quantity);
      form.setValue("sharePM", 100 * quantity);
    } else {
      // Reset shares to 0 for Stock IN (Purchase)
      form.setValue("shareBea", 0);
      form.setValue("shareSteven", 0);
      form.setValue("sharePM", 0);
    }
  }, [quantity, type, form]);

  const onSubmit = async (values: FormValues) => {
    try {
      const isStockIn = values.type === "IN";
      
      const payload = {
        date: new Date(values.date),
        quantityIn: isStockIn ? values.quantity : 0,
        quantityOut: !isStockIn ? values.quantity : 0,
        description: values.description,
        
        // Cost logic
        costPerUnit: isStockIn ? String(values.unitPrice) : String(values.costPerUnit), 
        totalCost: isStockIn 
          ? String(values.quantity * values.unitPrice) 
          : String(values.quantity * (values.costPerUnit || 0)),

        // Sales logic
        pricePerUnit: !isStockIn ? String(values.unitPrice) : "0",
        totalPrice: !isStockIn ? String(values.quantity * values.unitPrice) : "0",

        // Profit logic
        totalProfit: !isStockIn 
          ? String((values.unitPrice - (values.costPerUnit || 0)) * values.quantity) 
          : "0",
        
        shareBea: String(values.shareBea || 0),
        shareSteven: String(values.shareSteven || 0),
        sharePM: String(values.sharePM || 0),
        remarks: values.remarks,
      };

      if (transaction) {
        await updateTransaction({ id: transaction.id, ...payload });
      } else {
        await createTransaction(payload);
      }
      
      setOpen(false);
      if (!transaction) form.reset();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {transaction ? (
          <button className="text-slate-300 hover:text-primary transition-colors">
            <Edit2 className="w-4 h-4" />
          </button>
        ) : (
          <Button className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25 rounded-xl gap-2 h-12 px-6">
            <Plus className="w-5 h-5" />
            <span>New Transaction</span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">{transaction ? "Edit Transaction" : "Record Transaction"}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
            
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Transaction Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-12 rounded-xl">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="IN">
                          <div className="flex items-center gap-2 text-green-600">
                            <ArrowDownToLine className="w-4 h-4" /> Stock In (Purchase)
                          </div>
                        </SelectItem>
                        <SelectItem value="OUT">
                          <div className="flex items-center gap-2 text-red-600">
                            <ArrowUpFromLine className="w-4 h-4" /> Stock Out (Sales)
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} className="h-12 rounded-xl" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rice Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-12 rounded-xl">
                        <SelectValue placeholder="Select rice type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="5kg">5kg</SelectItem>
                      <SelectItem value="10kg">10kg</SelectItem>
                      <SelectItem value="25kg">25kg</SelectItem>
                      <SelectItem value="50kg">50kg</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity (Sacks)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} className="h-12 rounded-xl font-mono" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="unitPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{type === "IN" ? "Cost / Sack" : "Selling Price / Sack"}</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} className="h-12 rounded-xl font-mono" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex flex-col justify-end pb-3">
                 <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
                 <p className="text-xl font-bold font-mono">₱{totalAmount.toLocaleString()}</p>
              </div>
            </div>

            {type === "OUT" && (
              <div className="p-4 bg-slate-50 rounded-xl border border-border space-y-4">
                <h4 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">Profit Calculation</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="costPerUnit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Original Cost / Sack</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} className="bg-white" placeholder="Enter puhunan..." />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex flex-col justify-end pb-2">
                    <p className="text-sm text-muted-foreground">Estimated Profit</p>
                    <p className={cn("text-xl font-bold font-mono", potentialProfit > 0 ? "text-green-600" : "text-red-600")}>
                      ₱{potentialProfit.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-200">
                  <FormField
                    control={form.control}
                    name="shareBea"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Share Bea</FormLabel>
                        <FormControl><Input type="number" className="h-9 bg-white" {...field} /></FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="shareSteven"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Share Steven</FormLabel>
                        <FormControl><Input type="number" className="h-9 bg-white" {...field} /></FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="sharePM"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Share PM</FormLabel>
                        <FormControl><Input type="number" className="h-9 bg-white" {...field} /></FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            <FormField
              control={form.control}
              name="remarks"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Remarks</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Optional notes..." {...field} className="rounded-xl" />
                  </FormControl>
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isPending} className="w-full h-12 rounded-xl text-lg font-semibold">
              {isPending ? "Saving..." : "Save Transaction"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
