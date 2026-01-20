import { useTransactions } from "@/hooks/use-transactions";
import { useSetting } from "@/hooks/use-settings";
import { Sidebar } from "@/components/Sidebar";
import { KPICard } from "@/components/KPICard";
import { Wallet, TrendingUp, Package, PhilippinePeso, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useMemo } from "react";
import { StockCardView } from "@/components/StockCardView";
import { TransactionForm } from "@/components/TransactionForm";

export default function Home() {
  const { data: transactions, isLoading } = useTransactions();
  const { data: initialBudgetSetting } = useSetting("initial_budget");

  const stats = useMemo(() => {
    if (!transactions) return null;

    const initialBudget = Number(initialBudgetSetting?.value || 0);
    
    let currentBalance = 0;
    let totalProfit = 0;
    let totalPurchases = 0;
    let totalSales = 0;
    let currentStock = 0;
    let totalSacksSold = 0;

    // Sort chronologically for calculation
    const sorted = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    sorted.forEach(t => {
      // Stock math
      currentStock = currentStock + (t.quantityIn || 0) - (t.quantityOut || 0);
      totalSacksSold += (t.quantityOut || 0);
      
      // Money math
      const cost = Number(t.totalCost || 0);
      const sales = Number(t.totalPrice || 0);
      const profit = Number(t.totalProfit || 0);
      
      totalPurchases += cost;
      totalSales += sales;
      totalProfit += profit;

      // Cash Flow Calculation logic
      // Subtract purchase costs (Stock IN) from cash on hand
      if ((t.quantityIn || 0) > 0) currentBalance -= cost;
      // Add sales revenue (Stock OUT) to cash on hand
      if ((t.quantityOut || 0) > 0) currentBalance += sales;

      // Subtract disbursed shares from total sales (Cash on Hand)
      if (t.disbursedBea) currentBalance -= Number(t.shareBea || 0);
      if (t.disbursedSteven) currentBalance -= Number(t.shareSteven || 0);
      if (t.disbursedPM) currentBalance -= Number(t.sharePM || 0);
    });

    const cashOnHand = initialBudget + currentBalance;

    return {
      initialBudget,
      cashOnHand,
      totalProfit,
      currentStock,
      totalSacksSold
    };
  }, [transactions, initialBudgetSetting]);

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen bg-slate-50 text-slate-400">Loading Dashboard...</div>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50/50">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-display font-bold text-slate-900">Dashboard</h2>
            <p className="text-muted-foreground mt-1">Business Overview & Stock Card</p>
          </div>
          <div className="flex items-center gap-4">
            <TransactionForm />
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <KPICard 
            title="Total Budget (Puhunan)" 
            value={`₱${stats?.initialBudget.toLocaleString()}`} 
            icon={<Wallet className="w-6 h-6" />}
            className="border-l-4 border-l-blue-500"
          />
          <KPICard 
            title="Cash on Hand" 
            value={`₱${stats?.cashOnHand.toLocaleString()}`} 
            icon={<PhilippinePeso className="w-6 h-6" />}
            className="border-l-4 border-l-green-500"
            description="Initial Budget + Sales - (Purchases + Disbursements)"
          />
          <KPICard 
            title="Total Profit" 
            value={`₱${stats?.totalProfit.toLocaleString()}`} 
            icon={<TrendingUp className="w-6 h-6" />}
            trend="+12%" trendUp
            className="border-l-4 border-l-purple-500"
          />
          <KPICard 
            title="Current Stock Level" 
            value={`${stats?.currentStock} Sacks`} 
            icon={<Package className="w-6 h-6" />}
            description="Inventory on hand"
            className="border-l-4 border-l-orange-500"
          />
          <KPICard 
            title="Total Sacks Sold" 
            value={`${stats?.totalSacksSold} Sacks`} 
            icon={<ArrowRight className="w-6 h-6" />}
            description="Accumulated sales quantity"
            className="border-l-4 border-l-red-500"
          />
        </div>

        <div className="bg-white rounded-2xl p-6 border border-border shadow-sm overflow-hidden h-[600px] flex flex-col">
          <StockCardView compact />
        </div>
      </main>
    </div>
  );
}
