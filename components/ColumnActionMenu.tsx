import { useState, useRef, useEffect } from "react";
import { MoreHorizontal, Trash2, Archive, Clock, CheckCircle2 } from "lucide-react";
import { clsx } from "clsx";

type CleanUpOption = "manual" | "24h" | "7d" | "30d";

export function ColumnActionMenu({ 
  onArchiveAll, 
  onSetAutoArchive 
}: { 
  onArchiveAll: () => void;
  onSetAutoArchive: (option: CleanUpOption) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<CleanUpOption>("manual");
  const menuRef = useRef<HTMLDivElement>(null);

  // Tutup menu kalau klik di luar
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectOption = (opt: CleanUpOption) => {
    setSelectedOption(opt);
    onSetAutoArchive(opt);
    // Jangan close menu biar user liat feedback
  };

  return (
    <div className="relative" ref={menuRef}>
      {/* Tombol Trigger Titik Tiga */}
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-md transition"
      >
        <MoreHorizontal size={16} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-8 right-0 w-64 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          
          <div className="p-3 border-b border-gray-100 bg-gray-50">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Done Column Settings</h4>
          </div>

          <div className="p-2 space-y-1">
            {/* Opsi 1: Bersihkan Sekarang */}
            <button 
              onClick={() => { onArchiveAll(); setIsOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition group"
            >
              <Archive size={16} className="text-red-500 group-hover:text-red-700" />
              <div className="text-left">
                <span className="font-medium block">Archive All Now</span>
                <span className="text-[10px] text-red-400 opacity-80 block">Clear 'Done' column immediately</span>
              </div>
            </button>
          </div>

          <div className="h-px bg-gray-100 mx-2 my-1" />

          {/* Opsi 2: Auto Archive Rules */}
          <div className="p-2">
            <div className="px-3 py-1 mb-1 flex items-center gap-2 text-xs font-medium text-gray-400">
              <Clock size={12} /> Auto-archive rules
            </div>
            
            {[
              { id: "manual", label: "Never (Manual only)" },
              { id: "24h", label: "After 24 hours" },
              { id: "7d", label: "After 7 days" },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleSelectOption(opt.id as CleanUpOption)}
                className={clsx(
                  "w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition mb-1",
                  selectedOption === opt.id 
                    ? "bg-blue-50 text-blue-700" 
                    : "text-gray-600 hover:bg-gray-50"
                )}
              >
                <span>{opt.label}</span>
                {selectedOption === opt.id && <CheckCircle2 size={14} className="text-blue-600" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}