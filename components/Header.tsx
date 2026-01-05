"use client";

import { Search, Filter, ChevronDown, ChevronRight } from "lucide-react";

interface HeaderProps {
  currentCategory: string;
  onCategoryChange: (category: string) => void;
}

const CATEGORIES = ["Banquet Event", "Wedding", "Meeting", "Other"];

export function Header({ currentCategory, onCategoryChange }: HeaderProps) {
  return (
    <header className="flex flex-col gap-6 p-8 pb-4 bg-white">
      {/* Top Row: Breadcrumb & View Selector */}
      <div className="flex items-center justify-between">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-gray-600">
          <div className="w-6 h-4 bg-[#D32F2F] rounded-sm"></div> 
          <span className="font-medium text-lg">Work Order</span>
          <ChevronRight size={20} />
          <span className="font-bold text-lg text-black">{currentCategory}</span>
        </div>

        {/* View Selector */}
        <div className="relative group">
          <button className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 rounded-md text-sm text-gray-600 font-medium hover:bg-gray-50 bg-white">
            {currentCategory}
            <ChevronDown size={14} />
          </button>
          
          {/* Simple Dropdown for Demo */}
          <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-md shadow-lg hidden group-hover:block z-10">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => onCategoryChange(cat)}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 first:rounded-t-md last:rounded-b-md"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Search & Filters */}
      <div className="flex items-center justify-between mt-2">
        {/* Left: Search & Filter */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input 
              type="text" 
              placeholder="Search" 
              className="pl-10 pr-4 py-2 border border-black rounded-lg w-64 focus:outline-none focus:ring-1 focus:ring-gray-400 font-medium placeholder:text-gray-500"
            />
          </div>
          
          <button className="flex items-center gap-2 px-4 py-2 border border-black rounded-lg font-medium hover:bg-gray-50">
            <Filter size={18} />
            Filter
          </button>
        </div>

        {/* Right: Filters */}
        <div className="flex items-center gap-3">
          <DropdownButton label="Engineering" />
          <DropdownButton label="Priority" />
          <DropdownButton label="Sort By" />
        </div>
      </div>
      
      <div className="h-px bg-black w-full mt-2"></div>
    </header>
  );
}

function DropdownButton({ label }: { label: string }) {
  return (
    <button className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 rounded-md text-sm text-gray-600 font-medium hover:bg-gray-50 bg-gray-100/50">
      {label}
      <ChevronDown size={14} />
    </button>
  );
}
