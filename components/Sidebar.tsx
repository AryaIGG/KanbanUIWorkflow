"use client";

import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  CalendarDays, 
  Home, 
  PlusSquare, 
  UtensilsCrossed, 
  ClipboardList, 
  Settings, 
  Radio, 
  FileBarChart,
  ChevronDown
} from "lucide-react";

const menuItems = [
  { name: "DASHBOARD", icon: LayoutDashboard },
  { name: "RESERVATION", icon: CalendarDays },
  { name: "HOUSEKEEPING", icon: Home },
  { name: "EXTRA", icon: PlusSquare },
  { name: "BANQUET", icon: UtensilsCrossed },
  { name: "WORK ORDER", icon: ClipboardList, active: true },
  { name: "SETTINGS", icon: Settings },
  { name: "CHANNELS", icon: Radio },
  { name: "REPORT", icon: FileBarChart },
];

export function Sidebar() {
  return (
    <aside className="w-64 bg-[#F3E6E6] border-r border-gray-300 flex flex-col h-screen shrink-0">
      {/* Logo Area */}
      <div className="p-8 flex flex-col items-center justify-center border-b border-gray-300/50 mb-4">
        <div className="flex gap-1 h-12 items-center">
            {/* Imitating the logo in the image: 5 vertical red bars of varying heights/positions */}
            <div className="w-3 h-8 bg-[#D32F2F] rounded-full"></div>
            <div className="w-3 h-10 bg-[#D32F2F] rounded-full -mt-2"></div>
            <div className="w-3 h-12 bg-[#D32F2F] rounded-full"></div>
            <div className="w-3 h-10 bg-[#D32F2F] rounded-full -mt-2"></div>
            <div className="w-3 h-8 bg-[#D32F2F] rounded-full"></div>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 overflow-y-auto px-4 space-y-2">
        {menuItems.map((item) => (
          <div
            key={item.name}
            className={cn(
              "group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors",
              item.active ? "bg-[#EBCaca]/50 font-semibold" : "hover:bg-gray-100/50"
            )}
          >
            <div className="flex items-center gap-3">
              {/* Icon Container - Red rounded square */}
              <div className={cn(
                "w-8 h-8 rounded-md flex items-center justify-center text-white shadow-sm",
                "bg-[#FF5252]" 
              )}>
                 {/* Assuming the icons in the image are inside the red box or just simple markers. 
                     The image shows red squares with something inside. I'll just use the icon inside white. */}
                 <item.icon size={16} className="text-white" strokeWidth={2.5} />
              </div>
              <span className="text-sm font-medium tracking-wide text-gray-800">
                {item.name}
              </span>
            </div>
            
            <ChevronDown size={16} className="text-gray-500" />
          </div>
        ))}
      </nav>
      
      {/* Bottom padding or footer if needed */}
      <div className="p-4"></div>
    </aside>
  );
}
