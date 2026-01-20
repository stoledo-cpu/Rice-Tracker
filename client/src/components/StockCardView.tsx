import { useTransactions, useDeleteTransaction, useUpdateTransaction } from "@/hooks/use-transactions";
import { format, isSameDay, isSameMonth } from "date-fns";
import { Trash2, AlertCircle, Search, Calendar as CalendarIcon, X } from "lucide-react";
import { TransactionForm } from "@/components/TransactionForm";
import { useMemo, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { DisbursementDialog } from "@/components/DisbursementDialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

interface StockCardViewProps {
  compact?: boolean;
}

export function StockCardView({ compact = false }: StockCardViewProps) {
  const { data: transactions, isLoading } = useTransactions();
  const { mutate: deleteTransaction } = useDeleteTransaction();
  const { mutate: updateTransaction } = useUpdateTransaction();

  const [disbursementState, setDisbursementState] = useState<{
    open: boolean;
    partner: "Bea" | "Steven" | "PM" | null;
    transactionId: number | null;
  }>({
    open: false,
    partner: null,
    transactionId: null,
  });

  const [filters, setFilters] = useState({
    search: "",
    type: "ALL",
    dateFilter: "ALL", // ALL, TODAY, MONTH, CUSTOM
    customDate: undefined as Date | undefined,
  });

  const handleDisbursementClick = (transactionId: number, partner: "Bea" | "Steven" | "PM", currentDisbursed: boolean) => {
    if (currentDisbursed) {
      const updateKey = `disbursed${partner}`;
      const methodKey = `disbursementMethod${partner}`;
      const timeKey = `disbursementAt${partner}`;
      updateTransaction({ 
        id: transactionId, 
        [updateKey]: false,
        [methodKey]: null,
        [timeKey]: null
      });
    } else {
      setDisbursementState({ open: true, partner, transactionId });
    }
  };

  const onConfirmDisbursement = (method: string, date: Date) => {
    if (disbursementState.transactionId && disbursementState.partner) {
      const partner = disbursementState.partner;
      const updateKey = `disbursed${partner}`;
      const methodKey = `disbursementMethod${partner}`;
      const timeKey = `disbursementAt${partner}`;
      
      updateTransaction({
        id: disbursementState.transactionId,
        [updateKey]: true,
        [methodKey]: method,
        [timeKey]: date.toISOString()
      });
      
      setDisbursementState({ open: false, partner: null, transactionId: null });
    }
  };

  const data = useMemo(() => {
    if (!transactions) return [];
    
    // First calculate running balance on ALL transactions (sorted ascending)
    const sortedAll = [...transactions].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    let runningBalance = 0;
    const withBalance = sortedAll.map(t => {
      runningBalance = runningBalance + (t.quantityIn || 0) - (t.quantityOut || 0);
      return { ...t, balance: runningBalance };
    });

    // Then apply filters
    return withBalance.filter(t => {
      const matchesSearch = t.description.toLowerCase().includes(filters.search.toLowerCase());
      const matchesType = filters.type === "ALL" || 
        (filters.type === "IN" && (t.quantityIn || 0) > 0) || 
        (filters.type === "OUT" && (t.quantityOut || 0) > 0);
      
      let matchesDate = true;
      const tDate = new Date(t.date);
      const now = new Date();
      if (filters.dateFilter === "TODAY") {
        matchesDate = isSameDay(tDate, now);
      } else if (filters.dateFilter === "MONTH") {
        matchesDate = isSameMonth(tDate, now);
      } else if (filters.dateFilter === "CUSTOM_MONTH" && filters.customDate) {
        matchesDate = isSameMonth(tDate, filters.customDate);
      } else if (filters.dateFilter === "CUSTOM" && filters.customDate) {
        matchesDate = isSameDay(tDate, filters.customDate);
      }

      return matchesSearch && matchesType && matchesDate;
    }).reverse(); // Show newest first
  }, [transactions, filters]);

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading Stock Card...</div>;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {!compact && (
        <header className="pb-4 flex justify-between items-center sticky top-0 z-10 bg-inherit">
          <div>
            <h2 className="text-2xl font-display font-bold text-slate-900">Stock Card</h2>
            <p className="text-muted-foreground">Transaction History & Inventory Movement</p>
          </div>
          <TransactionForm />
        </header>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-4 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 font-bold" />
          <Input 
            placeholder="Search Description..." 
            className="pl-9 border-slate-400 bg-white shadow-md font-medium text-slate-900 placeholder:text-slate-400"
            value={filters.search}
            onChange={(e) => setFilters(f => ({ ...f, search: e.target.value }))}
          />
        </div>
        <Select value={filters.type} onValueChange={(v) => setFilters(f => ({ ...f, type: v }))}>
          <SelectTrigger className="w-[120px] border-slate-400 bg-white shadow-md ring-offset-background focus:ring-2 focus:ring-primary font-semibold text-slate-900">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Types</SelectItem>
            <SelectItem value="IN">Stock IN</SelectItem>
            <SelectItem value="OUT">Stock OUT</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <Select 
            value={filters.dateFilter} 
            onValueChange={(v) => {
              setFilters(f => ({ ...f, dateFilter: v, customDate: v === 'CUSTOM' || v === 'CUSTOM_MONTH' ? f.customDate : undefined }));
            }}
          >
            <SelectTrigger className="w-[150px] border-slate-400 bg-white shadow-md ring-offset-background focus:ring-2 focus:ring-primary font-semibold text-slate-900">
              <SelectValue placeholder="Date Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Dates</SelectItem>
              <SelectItem value="TODAY">Today</SelectItem>
              <SelectItem value="MONTH">This Month</SelectItem>
              <SelectItem value="CUSTOM">Specific Day</SelectItem>
              <SelectItem value="CUSTOM_MONTH">Specific Month</SelectItem>
            </SelectContent>
          </Select>

          {(filters.dateFilter === 'CUSTOM' || filters.dateFilter === 'CUSTOM_MONTH') && (
            <div className="flex gap-2">
              {filters.dateFilter === 'CUSTOM_MONTH' ? (
                <div className="flex gap-2">
                  <Select 
                    value={filters.customDate ? format(filters.customDate, "M") : ""} 
                    onValueChange={(m) => {
                      const current = filters.customDate || new Date();
                      setFilters(f => ({ ...f, customDate: new Date(current.getFullYear(), parseInt(m) - 1, 1) }));
                    }}
                  >
                    <SelectTrigger className="w-[130px] border-slate-400 bg-white shadow-md ring-offset-background focus:ring-2 focus:ring-primary font-bold text-slate-900">
                      <SelectValue placeholder="Month" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 12 }).map((_, i) => (
                        <SelectItem key={i} value={String(i + 1)}>
                          {format(new Date(2024, i, 1), "MMMM")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select 
                    value={filters.customDate ? format(filters.customDate, "yyyy") : ""} 
                    onValueChange={(y) => {
                      const current = filters.customDate || new Date();
                      setFilters(f => ({ ...f, customDate: new Date(parseInt(y), current.getMonth(), 1) }));
                    }}
                  >
                    <SelectTrigger className="w-[110px] border-slate-400 bg-white shadow-md ring-offset-background focus:ring-2 focus:ring-primary font-bold text-slate-900">
                      <SelectValue placeholder="Year" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 10 }).map((_, i) => {
                        const year = new Date().getFullYear() - 5 + i;
                        return (
                          <SelectItem key={year} value={String(year)}>
                            {year}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-[180px] justify-start text-left font-semibold border-slate-400 bg-white shadow-md text-slate-900",
                        !filters.customDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filters.customDate ? format(filters.customDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={filters.customDate}
                      onSelect={(date) => setFilters(f => ({ ...f, customDate: date }))}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              )}
            </div>
          )}

          {(filters.search || filters.type !== "ALL" || filters.dateFilter !== "ALL") && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setFilters({ search: "", type: "ALL", dateFilter: "ALL", customDate: undefined })}
              className="h-9 w-9 text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="rounded-xl border border-border bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100/80 text-xs uppercase font-semibold text-slate-500 sticky top-0 z-10">
                <tr>
                  <th className="px-4 py-3 border-b">Date</th>
                  <th className="px-4 py-3 border-b text-center bg-blue-50/50 text-blue-700 border-x border-slate-200">IN</th>
                  <th className="px-4 py-3 border-b text-center bg-red-50/50 text-red-700 border-r border-slate-200">OUT</th>
                  <th className="px-4 py-3 border-b text-center font-bold text-slate-700 border-r border-slate-200">BAL</th>
                  <th className="px-4 py-3 border-b min-w-[120px]">Description</th>
                  <th className="px-4 py-3 border-b text-right border-l border-slate-200">Cost/Sack</th>
                  <th className="px-4 py-3 border-b text-right">Total Cost</th>
                  <th className="px-4 py-3 border-b text-right border-l border-slate-200">Price/Sack</th>
                  <th className="px-4 py-3 border-b text-right">Total Sales</th>
                  <th className="px-4 py-3 border-b text-right bg-green-50/50 text-green-700 font-bold border-l border-slate-200">Profit</th>
                  <th className="px-4 py-3 border-b text-right text-slate-600 bg-amber-50/30 border-l border-slate-200">Bea</th>
                  <th className="px-4 py-3 border-b text-right text-slate-600 bg-amber-50/30">Steven</th>
                  <th className="px-4 py-3 border-b text-right text-slate-600 bg-amber-50/30">PM</th>
                  <th className="px-4 py-3 border-b border-l border-slate-200">Remarks</th>
                  <th className="px-4 py-3 border-b text-center w-10">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.length === 0 ? (
                  <tr>
                    <td colSpan={15} className="p-12 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-3">
                        <AlertCircle className="w-10 h-10 text-slate-300" />
                        <p>No transactions yet.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  data.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-4 py-3 font-medium text-slate-700 whitespace-nowrap">
                        {format(new Date(row.date), "MMM dd, yyyy")}
                      </td>
                      <td className="px-4 py-3 text-center bg-blue-50/30 border-x border-slate-100 font-medium text-blue-600">
                        {row.quantityIn || "-"}
                      </td>
                      <td className="px-4 py-3 text-center bg-red-50/30 border-r border-slate-100 font-medium text-red-600">
                        {row.quantityOut || "-"}
                      </td>
                      <td className="px-4 py-3 text-center font-bold bg-slate-50 border-r border-slate-100">
                        {row.balance}
                      </td>
                      <td className="px-4 py-3 text-slate-600 font-medium">{row.description}</td>
                      <td className="px-4 py-3 text-right font-mono text-slate-500 border-l border-slate-100">
                        {Number(row.costPerUnit) > 0 ? `₱${Number(row.costPerUnit).toLocaleString()}` : "-"}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-500">
                        {Number(row.totalCost) > 0 ? `₱${Number(row.totalCost).toLocaleString()}` : "-"}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-500 border-l border-slate-100">
                        {Number(row.pricePerUnit) > 0 ? `₱${Number(row.pricePerUnit).toLocaleString()}` : "-"}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-medium text-slate-700">
                        {Number(row.totalPrice) > 0 ? `₱${Number(row.totalPrice).toLocaleString()}` : "-"}
                      </td>
                      <td className={cn(
                        "px-4 py-3 text-right font-mono font-bold border-l border-slate-100 bg-green-50/30",
                        Number(row.totalProfit) > 0 ? "text-green-600" : "text-slate-300"
                      )}>
                        {Number(row.totalProfit) !== 0 ? `₱${Number(row.totalProfit).toLocaleString()}` : "-"}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-medium text-slate-700 bg-amber-50/10 border-l border-slate-100">
                        <div className="flex items-center justify-end gap-2">
                          <div className="flex flex-col items-end">
                            {(row.quantityOut || 0) > 0 && Number(row.shareBea) > 0 ? `₱${Number(row.shareBea).toLocaleString()}` : "-"}
                            {row.disbursedBea && (
                              <div className="flex flex-col items-end mt-1">
                                <span className="text-[10px] text-green-600 font-sans leading-none whitespace-nowrap">
                                  {row.disbursementMethodBea}
                                </span>
                                {row.disbursementAtBea && (
                                  <span className="text-[9px] text-slate-400 font-sans leading-none mt-0.5">
                                    {format(new Date(row.disbursementAtBea), "MMM dd, yyyy")}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                          {(row.quantityOut || 0) > 0 && Number(row.shareBea) > 0 && (
                            <Checkbox 
                              checked={!!row.disbursedBea} 
                              onCheckedChange={() => handleDisbursementClick(row.id, "Bea", !!row.disbursedBea)}
                              className="h-4 w-4"
                            />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-medium text-slate-700 bg-amber-50/10">
                        <div className="flex items-center justify-end gap-2">
                          <div className="flex flex-col items-end">
                            {(row.quantityOut || 0) > 0 && Number(row.shareSteven) > 0 ? `₱${Number(row.shareSteven).toLocaleString()}` : "-"}
                            {row.disbursedSteven && (
                              <div className="flex flex-col items-end mt-1">
                                <span className="text-[10px] text-green-600 font-sans leading-none whitespace-nowrap">
                                  {row.disbursementMethodSteven}
                                </span>
                                {row.disbursementAtSteven && (
                                  <span className="text-[9px] text-slate-400 font-sans leading-none mt-0.5">
                                    {format(new Date(row.disbursementAtSteven), "MMM dd, yyyy")}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                          {(row.quantityOut || 0) > 0 && Number(row.shareSteven) > 0 && (
                            <Checkbox 
                              checked={!!row.disbursedSteven} 
                              onCheckedChange={() => handleDisbursementClick(row.id, "Steven", !!row.disbursedSteven)}
                              className="h-4 w-4"
                            />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-medium text-slate-700 bg-amber-50/10">
                        <div className="flex items-center justify-end gap-2">
                          <div className="flex flex-col items-end">
                            {(row.quantityOut || 0) > 0 && Number(row.sharePM) > 0 ? `₱${Number(row.sharePM).toLocaleString()}` : "-"}
                            {row.disbursedPM && (
                              <div className="flex flex-col items-end mt-1">
                                <span className="text-[10px] text-green-600 font-sans leading-none whitespace-nowrap">
                                  {row.disbursementMethodPM}
                                </span>
                                {row.disbursementAtPM && (
                                  <span className="text-[9px] text-slate-400 font-sans leading-none mt-0.5">
                                    {format(new Date(row.disbursementAtPM), "MMM dd, yyyy")}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                          {(row.quantityOut || 0) > 0 && Number(row.sharePM) > 0 && (
                            <Checkbox 
                              checked={!!row.disbursedPM} 
                              onCheckedChange={() => handleDisbursementClick(row.id, "PM", !!row.disbursedPM)}
                              className="h-4 w-4"
                            />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs border-l border-slate-100 italic max-w-[150px] truncate">
                        {row.remarks || "-"}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center gap-2">
                          <TransactionForm transaction={row} />
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <button className="text-slate-300 hover:text-red-500 transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Transaction?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action cannot be undone. This will permanently delete the transaction record.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => deleteTransaction(row.id)} className="bg-red-500 hover:bg-red-600">
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <DisbursementDialog 
        open={disbursementState.open}
        onOpenChange={(open) => setDisbursementState(s => ({ ...s, open }))}
        onConfirm={onConfirmDisbursement}
        partnerName={disbursementState.partner || ""}
      />
    </div>
  );
}
