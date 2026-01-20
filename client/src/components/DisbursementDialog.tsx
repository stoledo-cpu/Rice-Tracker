import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  method: z.string().min(1, "Please select a payment method"),
  date: z.date(),
});

interface DisbursementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (method: string, date: Date) => void;
  partnerName: string;
}

export function DisbursementDialog({ open, onOpenChange, onConfirm, partnerName }: DisbursementDialogProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { 
      method: "",
      date: new Date(),
    },
  });

  // Reset form when opening
  useEffect(() => {
    if (open) {
      form.reset({
        method: "",
        date: new Date(),
      });
    }
  }, [open, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    onConfirm(values.method, values.date);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-white">
        <DialogHeader>
          <DialogTitle>Confirm Disbursement for {partnerName}</DialogTitle>
        </DialogHeader>
        <div className="py-2">
          <p className="text-sm text-muted-foreground">Recording payout for the selected share.</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Disbursement Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal border-slate-400 bg-white shadow-sm",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 z-[10000] bg-white" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="method"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Transaction Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="border-slate-400 bg-white shadow-md font-semibold text-slate-900">
                        <SelectValue placeholder="Select method" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="z-[10000] bg-white border-slate-300">
                      <SelectItem value="Cash" className="hover:bg-slate-100 cursor-pointer">Cash</SelectItem>
                      <SelectItem value="Fund transfer: BDO" className="hover:bg-slate-100 cursor-pointer">Fund transfer: BDO</SelectItem>
                      <SelectItem value="Fund transfer: BPI" className="hover:bg-slate-100 cursor-pointer">Fund transfer: BPI</SelectItem>
                      <SelectItem value="Fund transfer: Gcash" className="hover:bg-slate-100 cursor-pointer">Fund transfer: Gcash</SelectItem>
                      <SelectItem value="Fund transfer: CIMB" className="hover:bg-slate-100 cursor-pointer">Fund transfer: CIMB</SelectItem>
                      <SelectItem value="Fund transfer: Other Banks" className="hover:bg-slate-100 cursor-pointer">Fund transfer: Other Banks</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="gap-2 sm:gap-0">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" className="bg-green-600 hover:bg-green-700">Confirm Disbursement</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
