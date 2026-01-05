// lib/types.ts

export interface Task {
  id: string;
  category: string;
  status: string;
  
  // Field Utama
  title?: string;
  description?: string;
  comments?: string[];

  // --- FIELD BARU SESUAI GAMBAR ---
  source?: string;
  sourceName?: string;
  urgency?: string;
  eventName?: string;
  location?: string;
  pic?: string;
  remark?: string;

  // Field lama (opsional, bisa dibiarkan agar tidak error di file lain)
  assignee?: string; 
  details?: string[];
  team?: string;
  reporter?: string;
}