"use client";

import { useState, useRef, useEffect } from "react";
import { Task } from "@/lib/types";
import { 
  MoreHorizontal, Plus, Archive, Clock, CheckCircle2, Trash2 
} from "lucide-react";
import TaskModal from "@/components/TaskModal";
import { clsx } from "clsx";

// --- IMPORT DND ---
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";

// --- 1. COMPONENT MENU ---
type CleanUpOption = "manual" | "24h" | "7d" | "30d";

function ColumnActionMenu({ 
  onArchiveAll, 
  onSetAutoArchive 
}: { 
  onArchiveAll: () => void;
  onSetAutoArchive: (option: CleanUpOption) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<CleanUpOption>("manual");
  const menuRef = useRef<HTMLDivElement>(null);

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
  };

  return (
    <div className="relative" ref={menuRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="p-1 hover:bg-gray-200 rounded text-gray-500 transition-colors"
      >
        <MoreHorizontal size={16} />
      </button>

      {isOpen && (
        <div className="absolute top-8 right-0 w-64 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div className="p-3 border-b border-gray-100 bg-gray-50">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Done Column Settings</h4>
          </div>
          <div className="p-2 space-y-1">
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
          <div className="p-2">
            <div className="px-3 py-1 mb-1 flex items-center gap-2 text-xs font-medium text-gray-400">
              <Clock size={12} /> Auto-archive rules
            </div>
            {[{ id: "manual", label: "Never (Manual only)" }, { id: "24h", label: "After 24 hours" }, { id: "7d", label: "After 7 days" }].map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleSelectOption(opt.id as any)}
                className={clsx(
                  "w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition mb-1",
                  selectedOption === opt.id ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-50"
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

// --- TASK ACTION MENU ---
function TaskActionMenu({ onDelete }: { onDelete: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={menuRef} onClick={(e) => e.stopPropagation()}>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-600 transition-colors opacity-0 group-hover:opacity-100"
      >
        <MoreHorizontal size={16} />
      </button>

      {isOpen && (
        <div className="absolute top-6 right-0 w-32 bg-white rounded-lg shadow-xl border border-gray-200 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          <button 
            onClick={() => { onDelete(); setIsOpen(false); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50 transition text-left"
          >
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

// --- 2. MAIN COMPONENT ---
interface KanbanBoardProps {
  tasks: Task[];
  currentCategory: string; // Opsional jika dipakai filter
  onAddTask: (title: string) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onClearDone?: () => void;
}

const COLUMNS = [
  { id: "todo", label: "To Do", color: "bg-blue-500" },
  { id: "inprogress", label: "In Progress", color: "bg-orange-500" },
  { id: "done", label: "Done", color: "bg-green-500" },
] as const;

export default function KanbanBoard({ 
  tasks, 
  onAddTask, 
  onUpdateTask,
  onDeleteTask,
  onClearDone 
}: KanbanBoardProps) {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // State Hydration Fix
  const [isBrowser, setIsBrowser] = useState(false);
  useEffect(() => setIsBrowser(true), []);

  const handleCardClick = (task: Task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  // --- LOGIC DRAG END ---
  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const taskMoved = tasks.find((t) => t.id === draggableId);
    if (!taskMoved) return;

    const updatedTask = { ...taskMoved, status: destination.droppableId };
    onUpdateTask(updatedTask);
  };

  // --- [FIXED] FUNGSI YANG TADI HILANG ---
  const handleSaveModal = (updatedTask: Task) => {
    onUpdateTask(updatedTask);
    setSelectedTask(updatedTask);
  };

  return (
    <div className="flex-1 overflow-x-auto overflow-y-hidden bg-gray-50/50 p-6">
      
      {isBrowser && (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex h-full gap-6">
            
            {COLUMNS.map((col) => {
              const columnTasks = tasks.filter((t) => t.status === col.id);

              return (
                <div key={col.id} className="w-[350px] flex-shrink-0 flex flex-col h-full">
                  
                  {/* HEADER */}
                  <div className="flex items-center justify-between mb-4 px-1 shrink-0">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${col.color}`} />
                      <span className="font-semibold text-gray-700 text-sm">{col.label}</span>
                      <span className="bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full text-xs font-medium">
                        {columnTasks.length}
                      </span>
                    </div>
                    
                    <div className="flex gap-1 relative">
                       <button onClick={() => onAddTask("New Task")} className="p-1 hover:bg-gray-200 rounded text-gray-500">
                        <Plus size={16} />
                       </button>

                       {col.id === "done" ? (
                          <ColumnActionMenu 
                            onArchiveAll={() => onClearDone && onClearDone()}
                            onSetAutoArchive={(rule) => console.log("Rule:", rule)}
                          />
                       ) : (
                          <button className="p-1 hover:bg-gray-200 rounded text-gray-500">
                            <MoreHorizontal size={16} />
                          </button>
                       )}
                    </div>
                  </div>

                  {/* AREA DROP */}
                  <Droppable droppableId={col.id}>
                    {(provided, snapshot) => (
                      <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className={clsx(
                          "flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar transition-colors rounded-xl p-1",
                          snapshot.isDraggingOver ? "bg-gray-100/80 ring-2 ring-gray-200 border-dashed" : ""
                        )}
                      >
                        {columnTasks.map((task, index) => (
                          
                          // AREA GESER
                          <Draggable key={task.id} draggableId={task.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                onClick={() => handleCardClick(task)}
                                style={{
                                   ...provided.draggableProps.style,
                                   left: "auto !important", 
                                   top: "auto !important" 
                                }}
                                className={clsx(
                                  "group bg-white p-4 rounded-xl border border-gray-200 shadow-sm cursor-grab active:cursor-grabbing transition-all",
                                  "hover:shadow-lg hover:shadow-orange-500/20 hover:border-orange-500",
                                  snapshot.isDragging ? "shadow-2xl ring-2 ring-blue-500 rotate-2 scale-105 z-50" : ""
                                )}
                              >
                                <div className="flex items-center justify-between mb-3">
                                   <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                     {task.category || "General"}
                                   </span>
                                   <TaskActionMenu onDelete={() => onDeleteTask(task.id)} />
                                </div>

                                <h4 className="text-sm font-semibold text-gray-900 mb-3 leading-snug">
                                  {task.title || task.assignee || "Untitled Task"}
                                </h4>

                                <div className="flex items-center justify-between pt-3 border-t border-gray-50 mt-3">
                                  <div className="flex items-center gap-2">
                                     {task.assignee ? (
                                       <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-bold ring-2 ring-white">
                                         {task.assignee.charAt(0)}
                                       </div>
                                     ) : (
                                       <div className="w-6 h-6 rounded-full border border-dashed border-gray-300 flex items-center justify-center"><span className="sr-only">NA</span></div>
                                     )}
                                     <span className="text-xs text-gray-400 font-mono">{task.id}</span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        
                        {provided.placeholder}

                        <button 
                          onClick={() => onAddTask("New Task")}
                          className="w-full py-2 flex items-center justify-center gap-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition text-sm font-medium border border-transparent hover:border-gray-200 mt-2"
                        >
                          <Plus size={16} /> Create
                        </button>
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      )}

      {/* MODAL */}
      {isModalOpen && selectedTask && (
        <TaskModal 
          task={selectedTask}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveModal}
        />
      )}
    </div>
  );
}