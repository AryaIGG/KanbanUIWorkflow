"use client";

import { useState, useEffect } from "react";
import {
  X, List, MessageSquare, Users,
  Square, Check, MapPin, Activity, FileText, User, ChevronDown, Edit3, Building2,
} from "lucide-react";
import { clsx } from "clsx";
import { Task } from "@/lib/types"; 
import RichTextEditor from "@/components/RichTextEditor"; 

// --- CONFIG ---
type TabType = "criteria" | "comments" | "watchers";
const TABS_CONFIG = [
  { id: "criteria", label: "Criteria", icon: List, count: 0 },
  { id: "comments", label: "Comments", icon: MessageSquare, count: 2 },
  { id: "watchers", label: "Watchers", icon: Users, count: 3 },
] as const;

// Opsi Dropdown
const URGENCY_OPTIONS = ["High", "Medium", "Low"];
const SOURCE_OPTIONS = [
  "Front Office", "Housekeeping", "Food & Beverage", "Sales & Marketing",
  "Engineering", "Accounting", "Security", "Banquet", "Human Resources", "Executive Office"
];
const LOCATION_OPTIONS = [
  "Grand Ballroom", "Junior Ballroom", "Meeting Room 1", "Meeting Room 2", "Meeting Room 3",
  "Main Restaurant", "Lobby Lounge", "Poolside Area", "Sky Bar / Rooftop", "Executive Lounge",
  "Presidential Suite", "Business Center"
];

// --- HELPER COMPONENT: INPUT FIELD ---
const InputField = ({ 
  label, value, onChange, placeholder, autoFocus = false, disabled = false
}: {
  label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder: string; autoFocus?: boolean; disabled?: boolean; 
}) => (
  <div className="space-y-1.5">
    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide ml-1">{label}</label>
    <input
      autoFocus={autoFocus}
      disabled={disabled}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={clsx(
        "w-full px-3 py-2 border rounded-lg text-sm transition-all",
        disabled 
          ? "bg-gray-100 text-gray-500 border-gray-200 cursor-not-allowed select-none" 
          : "bg-gray-50 border-gray-200 text-gray-800 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
      )}
    />
  </div>
);

// --- COMPONENT: ASSIGNMENT SUMMARY CARD (MINI CARD) ---
const AssignmentSummaryCard = ({ data, onClick }: { data: Task; onClick: () => void }) => {
  return (
    <div 
      onClick={onClick}
      className="w-full max-w-md bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-gray-50 rounded-bl-full -mr-4 -mt-4 transition-colors group-hover:bg-blue-50" />

      <div className="relative flex items-start justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 text-white flex items-center justify-center text-lg font-bold shadow-md ring-4 ring-white">
            {data.pic ? data.pic.charAt(0).toUpperCase() : <User size={20} />}
          </div>
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-0.5">Person In Charge (PIC)</span>
            <h3 className="text-lg font-bold text-gray-900 leading-tight">{data.pic || "No PIC Assigned"}</h3>
            {data.sourceName && <p className="text-xs text-gray-500 mt-0.5">{data.sourceName}</p>}
          </div>
        </div>
        <div className="text-gray-400 group-hover:text-blue-600 transition-colors"><Edit3 size={18} /></div>
      </div>

      <div className="h-px bg-gray-100 w-full mb-4" />

      <div className="grid grid-cols-2 gap-y-3 gap-x-6">
        <div className="flex flex-col">
           <div className="flex items-center gap-1.5 text-gray-400 mb-1"><Building2 size={12} /><span className="text-[10px] font-bold uppercase tracking-wide">Department</span></div>
           <span className="text-sm font-medium text-gray-700 truncate">{data.source || "-"}</span>
        </div>
        <div className="flex flex-col">
           <div className="flex items-center gap-1.5 text-gray-400 mb-1"><Activity size={12} /><span className="text-[10px] font-bold uppercase tracking-wide">Urgency</span></div>
           <span className={clsx("text-xs font-bold px-2 py-0.5 rounded-md w-fit", data.urgency === 'High' ? "bg-red-50 text-red-600" : data.urgency === 'Medium' ? "bg-orange-50 text-orange-600" : "bg-blue-50 text-blue-600")}>{data.urgency || "Normal"}</span>
        </div>
        <div className="flex flex-col">
           <div className="flex items-center gap-1.5 text-gray-400 mb-1"><Square size={12} /><span className="text-[10px] font-bold uppercase tracking-wide">Event Name</span></div>
           <span className="text-sm font-medium text-gray-700 truncate">{data.eventName || "-"}</span>
        </div>
        <div className="flex flex-col">
           <div className="flex items-center gap-1.5 text-gray-400 mb-1"><MapPin size={12} /><span className="text-[10px] font-bold uppercase tracking-wide">Location</span></div>
           <span className="text-sm font-medium text-gray-700 truncate">{data.location || "-"}</span>
        </div>
         {data.remark && (
          <div className="col-span-2 flex flex-col mt-1">
             <div className="flex items-center gap-1.5 text-gray-400 mb-1"><FileText size={12} /><span className="text-[10px] font-bold uppercase tracking-wide">Remark</span></div>
             <p className="text-xs text-gray-600 bg-gray-50 p-2 rounded-lg border border-gray-100 italic">"{data.remark}"</p>
          </div>
         )}
      </div>
    </div>
  );
};

type AssignFormValues = {
  source: string; sourceName: string; urgency: string; location: string; pic: string; remark: string;
};

// --- COMPONENT: ASSIGN MODAL ---
function AssignModal({ 
  taskTitle, initialValues, onClose, onConfirm 
}: { 
  taskTitle: string; initialValues: AssignFormValues; onClose: () => void; onConfirm: (data: AssignFormValues) => void;
}) {
  const [formData, setFormData] = useState<AssignFormValues>(initialValues);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gray-900/20 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-[500px] bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <h3 className="font-semibold text-gray-900">Edit Assignment Details</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 transition rounded-md p-1 hover:bg-gray-100"><X size={18} /></button>
        </div>
        <div className="p-6 overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-1.5">
               <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide ml-1">Source</label>
               <div className="relative">
                 <select autoFocus value={formData.source} onChange={(e) => setFormData({ ...formData, source: e.target.value })} className={clsx("w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm appearance-none focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-all cursor-pointer", !formData.source ? "text-gray-400" : "text-gray-800")}>
                    <option value="" disabled>Select Department</option>
                    {SOURCE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                 </select>
                 <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400"><ChevronDown size={16} /></div>
               </div>
            </div>
            <InputField label="Source Name" value={formData.sourceName} onChange={(e) => setFormData({ ...formData, sourceName: e.target.value })} placeholder="e.g. John Doe" />
            <div className="space-y-1.5">
               <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide ml-1">Urgency</label>
               <div className="relative">
                 <select value={formData.urgency} onChange={(e) => setFormData({ ...formData, urgency: e.target.value })} className={clsx("w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm appearance-none focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-all cursor-pointer", !formData.urgency ? "text-gray-400" : "text-gray-800")}>
                    <option value="" disabled>Select Level</option>
                    {URGENCY_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                 </select>
                 <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400"><ChevronDown size={16} /></div>
               </div>
            </div>
            <InputField label="Event Name" value={taskTitle} onChange={() => {}} placeholder="Event Name" disabled={true} />
            <div className="col-span-2 space-y-1.5">
               <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide ml-1">Location</label>
               <div className="relative">
                 <select value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} className={clsx("w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm appearance-none focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-all cursor-pointer", !formData.location ? "text-gray-400" : "text-gray-800")}>
                    <option value="" disabled>Select Location</option>
                    {LOCATION_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                 </select>
                 <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400"><ChevronDown size={16} /></div>
               </div>
            </div>
            <InputField label="PIC" value={formData.pic} onChange={(e) => setFormData({ ...formData, pic: e.target.value })} placeholder="PIC Name" />
            <InputField label="Remark" value={formData.remark} onChange={(e) => setFormData({ ...formData, remark: e.target.value })} placeholder="Notes..." />
          </div>
        </div>
        <div className="px-5 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3 shrink-0">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-200/50 rounded-lg transition">Cancel</button>
          <button onClick={() => onConfirm(formData)} className="px-4 py-2 text-sm font-medium bg-gray-900 text-white rounded-lg hover:bg-black transition shadow-sm flex items-center gap-2"><Check size={16} /> Save Changes</button>
        </div>
      </div>
    </div>
  );
}

// --- MAIN COMPONENT ---
export default function TaskModal({ task, onClose, onSave }: { task: Task; onClose: () => void; onSave: (updated: Task) => void; }) {
  const [activeTab, setActiveTab] = useState<TabType>("comments");
  const [title, setTitle] = useState(task.title || ""); 
  const [description, setDescription] = useState(task.description ?? "");
  const [isAddingDesc, setIsAddingDesc] = useState(false);
  const [comments, setComments] = useState<string[]>(task.comments ?? []);
  const [newComment, setNewComment] = useState("");
  const [showAssignModal, setShowAssignModal] = useState(false);

  // Sync state
  useEffect(() => { 
    setTitle(task.title || ""); 
    setDescription(task.description || ""); 
  }, [task.title, task.description]);

  const hasAssignmentData = task.source || task.sourceName || task.urgency || task.eventName || task.location || task.pic || task.remark;

  const handleTitleBlur = () => {
    if (title !== task.title) {
      onSave({ ...task, title: title });
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
        
        <div className="relative w-[980px] h-[80vh] bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto flex flex-col">
            
            {/* HEADER AREA */}
            <div className="px-10 pt-10 pb-2 shrink-0">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <div className="flex items-center gap-2 font-medium text-gray-900">
                    <Square className="fill-blue-500 text-blue-500" size={16} />
                    <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-mono">{task.id || "ID"}</span>
                    <span className="truncate max-w-[400px] text-gray-600">{title || "Untitled Task"}</span>
                  </div>
                  <span className="text-gray-300">/</span>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-md border border-gray-200">{task.category || "General"}</span>
                  </div>
                </div>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-800 p-1 hover:bg-gray-100 rounded-full transition"><X size={24} /></button>
              </div>

              <input value={title} onChange={(e) => setTitle(e.target.value)} onBlur={handleTitleBlur} placeholder="Task title..." className="text-3xl font-bold text-gray-900 mb-6 bg-transparent focus:outline-none w-full placeholder:text-gray-300" />

              {/* --- [FIXED] RICH TEXT EDITOR IMPLEMENTATION --- */}
              <div className="mb-8 group">
                <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Description</div>
                
                {isAddingDesc ? (
                  // MODE EDIT: Tampilkan Editor
                  <div className="animate-in fade-in duration-200">
                    <RichTextEditor 
                      value={description} 
                      onChange={(html: string) => setDescription(html)} 
                      placeholder="Type /ai for Atlassian Intelligence or @ to mention and notify someone."
                      autoFocus={true}
                    />
                    <div className="flex justify-end mt-3 gap-2">
                      <button onClick={() => setIsAddingDesc(false)} className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-md transition">Cancel</button>
                      <button 
                        onClick={() => { 
                          onSave({ ...task, description }); 
                          setIsAddingDesc(false); 
                        }} 
                        className="px-3 py-1.5 text-xs font-medium bg-gray-900 text-white hover:bg-black rounded-md transition shadow-sm"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  // MODE BACA: Tampilkan HTML
                  <div 
                    onClick={() => setIsAddingDesc(true)} 
                    className={clsx(
                      "text-sm leading-relaxed p-3 -ml-3 rounded-lg cursor-text border border-transparent hover:border-gray-200 hover:bg-gray-50 transition-all min-h-[3rem]",
                      "prose prose-sm max-w-none text-gray-800", // Class penting untuk typography
                      !description && "text-gray-400 italic"
                    )}
                  >
                    {description ? (
                      <div dangerouslySetInnerHTML={{ __html: description }} />
                    ) : (
                      "Add a description to this task..."
                    )}
                  </div>
                )}
              </div>
              {/* ----------------------------------------------- */}

              {/* ASSIGNED DETAILS */}
              <div className="mb-10">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Assignment Details</div>
                </div>
                <div className="flex flex-col gap-3">
                  {!hasAssignmentData ? (
                     <button onClick={() => setShowAssignModal(true)} className="w-[200px] h-[100px] border border-dashed border-gray-300 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-all flex flex-col gap-3 items-center justify-center text-gray-400 hover:text-blue-500 group">
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-blue-100 transition-colors"><List size={18} /></div>
                        <span className="text-sm font-medium">Add details</span>
                     </button>
                  ) : (
                    <AssignmentSummaryCard data={task} onClick={() => setShowAssignModal(true)} />
                  )}
                </div>
              </div>
            </div>

            {/* TABS */}
            <div className="flex flex-col flex-1 bg-gray-50/50 border-t border-gray-100">
              <div className="px-10 border-b border-gray-200 bg-white sticky top-0 z-10">
                <div className="flex gap-8">
                  {TABS_CONFIG.map((tab) => (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id as TabType)} className={clsx("py-4 flex items-center gap-2 text-sm font-medium transition-all relative border-b-2", activeTab === tab.id ? "text-gray-900 border-gray-900" : "text-gray-500 border-transparent hover:text-gray-700")}>
                      <tab.icon size={16} /> {tab.label} {tab.count > 0 && <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-md text-[10px] font-bold">{tab.count}</span>}
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-10 min-h-[300px]">
                {activeTab === "comments" && (
                  <div className="space-y-8 max-w-3xl">
                     <div className="relative">
                        <RichTextEditor 
                          value={newComment}
                          onChange={(html: string) => setNewComment(html)}
                          placeholder="Write a comment..."
                        />
                        <div className="flex justify-end mt-2">
                           <button onClick={() => {
                              if (!newComment.trim()) return;
                              const updatedComments = [newComment, ...comments];
                              setComments(updatedComments);
                              setNewComment("");
                              onSave({ ...task, comments: updatedComments });
                           }} className="px-3 py-1.5 bg-gray-900 text-white rounded-lg text-xs font-semibold hover:bg-black transition">Post Comment</button>
                        </div>
                     </div>
                     <div className="space-y-4">
                        {Array.isArray(comments) && comments.map((c: any, i: number) => (
                           <div key={i} className="p-4 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 shadow-sm">
                              {typeof c === 'string' ? (
                                <div dangerouslySetInnerHTML={{ __html: c }} />
                              ) : JSON.stringify(c)}
                           </div>
                        ))}
                     </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showAssignModal && (
        <AssignModal
          taskTitle={title} 
          initialValues={{ 
            source: task.source || "", sourceName: task.sourceName || "", urgency: task.urgency || "", location: task.location || "", pic: task.pic || "", remark: task.remark || "",
          }}
          onClose={() => setShowAssignModal(false)}
          onConfirm={(formData) => { onSave({ ...task, ...formData, eventName: title }); setShowAssignModal(false); }}
        />
      )}
    </>
  );
}