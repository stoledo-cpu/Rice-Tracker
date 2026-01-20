import { Link, useLocation } from "wouter";
import { LayoutDashboard, FileSpreadsheet, Settings, PackageOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/stock-card", label: "Stock Card", icon: FileSpreadsheet },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const [location] = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className={cn(
      "h-screen bg-white border-r border-border hidden md:flex flex-col transition-all duration-300 sticky top-0",
      isCollapsed ? "w-20" : "w-64"
    )}>
      <div className="p-6 flex items-center justify-between overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex-shrink-0 flex items-center justify-center shadow-lg shadow-primary/25">
            <PackageOpen className="w-6 h-6 text-white" />
          </div>
          {!isCollapsed && (
            <div className="whitespace-nowrap">
              <h1 className="font-bold text-lg leading-tight">Bigasan</h1>
              <p className="text-xs text-muted-foreground font-medium">Inventory System</p>
            </div>
          )}
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="ml-2 text-slate-400 hover:text-primary hover:bg-slate-50 flex-shrink-0"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </Button>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1 overflow-x-hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                    : "text-muted-foreground hover:bg-slate-50 hover:text-foreground"
                )}
              >
                <Icon className={cn("w-5 h-5 flex-shrink-0", isActive ? "text-white" : "text-slate-400 group-hover:text-primary")} />
                {!isCollapsed && <span className="font-medium whitespace-nowrap">{item.label}</span>}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-border overflow-hidden">
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse flex-shrink-0" />
          {!isCollapsed && <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">Online</span>}
        </div>
      </div>
    </div>
  );
}
