"use client";

import { useState, useTransition } from "react";
import { MoreVertical, Edit2, Trash2 } from "lucide-react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { deleteHabit } from "@/lib/actions/habitActions";
import CreateHabitModal from "./CreateHabitModal";
import { toast } from "sonner";

export default function HabitCardMenu({ habit, userId }: { habit: any, userId: string }) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if(confirm("Are you sure you want to delete this habit? Past completion records will be safely preserved.")) {
      startTransition(async () => {
        try {
          const res = await deleteHabit(habit._id);
          if (res.success) {
            toast.success("Habit deleted successfully", {
              icon: "🗑️"
            });
          } else {
            toast.error("Failed to delete habit");
          }
        } catch(e) {
          toast.error("Server error");
        }
      });
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="p-2 hover:bg-secondary/40 rounded-full transition-colors lg:opacity-0 group-hover:opacity-100 disabled:opacity-50 outline-none focus:outline-none focus:ring-2 focus:ring-primary/20" disabled={isPending}>
            <MoreVertical className="w-5 h-5 text-foreground/50" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[160px] rounded-2xl border-border/50 bg-white/90 dark:bg-black/90 backdrop-blur-xl shadow-2xl p-1.5" sideOffset={8}>
          <DropdownMenuItem 
            className="flex items-center gap-2 py-2.5 px-3 cursor-pointer font-semibold text-sm hover:!bg-primary/10 hover:!text-primary rounded-[12px] transition-colors focus:bg-primary/10 focus:text-primary outline-none"
            onSelect={() => setIsEditOpen(true)}
          >
            <Edit2 className="w-4 h-4" /> Edit Habit
          </DropdownMenuItem>
          <DropdownMenuItem 
            className="flex items-center gap-2 py-2.5 px-3 cursor-pointer font-semibold text-sm text-red-500 hover:!bg-red-500/10 hover:!text-red-500 rounded-[12px] transition-colors focus:bg-red-500/10 outline-none"
            onSelect={handleDelete}
            disabled={isPending}
          >
             <Trash2 className="w-4 h-4" /> Soft Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <CreateHabitModal 
        userId={userId} 
        habitToEdit={habit} 
        open={isEditOpen} 
        onOpenChange={setIsEditOpen} 
      />
    </>
  );
}
