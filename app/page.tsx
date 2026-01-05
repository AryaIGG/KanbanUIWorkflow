"use client";

import { useState } from "react";
import { Header } from "@/components/Header";
import KanbanBoard from "@/components/KanbanBoard";
import { Sidebar } from "@/components/Sidebar";
import { Task } from "@/lib/types";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [currentCategory, setCurrentCategory] = useState("Banquet Event");

  const filteredTasks = tasks.filter(
    (task) => task.category.toLowerCase() === currentCategory.toLowerCase()
  );

  const handleAddTask = (title: string) => {
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      category: currentCategory,
      title: title, 
      assignee: "",
      status: "todo",
      details: [],
      comments: []
    };
    setTasks((prev) => [...prev, newTask]);
  };
  
  const handleUpdateTask = (updated: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? { ...t, ...updated } : t)));
  };

  // --- [BARU] FUNGSI UNTUK MENGHAPUS SEMUA TASK 'DONE' ---
  const handleClearDone = () => {
    if (confirm("Are you sure you want to archive all completed tasks?")) {
      setTasks((prev) => prev.filter((t) => t.status !== "done"));
    }
  };

  const handleDeleteTask = (taskId: string) => {
    if (confirm("Are you sure you want to delete this task?")) {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    }
  };

  return (
    <div className="flex h-screen w-full bg-white overflow-hidden font-sans text-black">
      <Sidebar />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header 
          currentCategory={currentCategory} 
          onCategoryChange={setCurrentCategory}
        />
        <KanbanBoard 
          tasks={filteredTasks} 
          currentCategory={currentCategory}
          onAddTask={handleAddTask}
          onUpdateTask={handleUpdateTask}
          onDeleteTask={handleDeleteTask}
          onClearDone={handleClearDone} 
        />
      </main>
    </div>
  );
}