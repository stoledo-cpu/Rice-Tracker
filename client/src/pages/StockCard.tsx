import { Sidebar } from "@/components/Sidebar";
import { StockCardView } from "@/components/StockCardView";

export default function StockCard() {
  return (
    <div className="flex min-h-screen bg-slate-50/50">
      <Sidebar />
      <main className="flex-1 overflow-hidden flex flex-col h-screen p-8">
        <StockCardView />
      </main>
    </div>
  );
}
