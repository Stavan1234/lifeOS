"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { 
  DndContext, 
  DragOverlay, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  useDroppable
} from "@dnd-kit/core";
import { 
  SortableContext, 
  arrayMove, 
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, AlertTriangle, AlertCircle, Eye, Coffee } from "lucide-react";

// --- Item Component ---
function HabitCard({ habit, isDragging, isOverlay, dragListeners }: any) {
  return (
    <div
      className={`group bg-card border ${isOverlay ? 'border-primary shadow-xl shadow-primary/20 scale-105 z-50' : 'border-border shadow-sm hover:border-primary/40'} p-3.5 rounded-2xl mb-3 flex items-center gap-3 relative overflow-hidden transition-all`}
    >
      <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${isOverlay ? 'bg-primary' : 'bg-primary/20 group-hover:bg-primary/50'} transition-colors`} />
      <div 
        {...dragListeners}
        className="text-foreground/30 group-hover:text-primary cursor-grab active:cursor-grabbing p-1.5 shrink-0 hover:bg-secondary/50 rounded-lg transition-colors ml-1"
      >
        <GripVertical className="w-5 h-5 pointer-events-none" />
      </div>
      <div className="flex-1 min-w-0 pr-2">
        <h4 className="font-bold text-foreground text-sm truncate">{habit.name}</h4>
        {habit.tinyVersion ? (
          <p className="text-xs text-foreground/60 truncate font-medium mt-0.5 group-hover:text-primary transition-colors">
            Tiny: {habit.tinyVersion}
          </p>
        ) : (
          <p className="text-[10px] text-foreground/40 font-bold uppercase truncate tracking-wider mt-0.5">
            No tiny version
          </p>
        )}
      </div>
    </div>
  );
}

function SortableHabitItem({ id, habit, isDropped }: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: id, data: { habit } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <motion.div animate={isDropped ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 0.3 }}>
        <HabitCard habit={habit} isDragging={isDragging} dragListeners={listeners} />
      </motion.div>
    </div>
  );
}

function QuadrantContainer({ id, title, subtitle, bgColor, items, icon: Icon, droppedId }: any) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div className={`p-5 lg:p-6 rounded-3xl ${bgColor} border flex flex-col h-full min-h-[300px] hover:shadow-inner transition-shadow shadow-sm`}>
      <div className="flex items-center gap-3 mb-5 pl-1">
        <div className="p-2.5 bg-background shadow-sm rounded-xl border border-border/50">
           <Icon className="w-5 h-5 text-foreground/70" />
        </div>
        <div>
          <h3 className="font-black text-foreground text-lg leading-tight tracking-tight">{title}</h3>
          <p className="text-[11px] font-bold text-foreground/50 uppercase tracking-widest mt-0.5">{subtitle}</p>
        </div>
      </div>
      <div ref={setNodeRef} className="flex-1 rounded-2xl transition-colors min-h-[150px]">
        <SortableContext id={id} items={items.map((i: any) => i._id)} strategy={rectSortingStrategy}>
          {items.map((habit: any) => (
            <SortableHabitItem key={habit._id} id={habit._id} habit={habit} isDropped={droppedId === habit._id} />
          ))}
          {items.length === 0 && (
            <div className="h-full min-h-[120px] flex items-center justify-center p-4 border-2 border-dashed border-foreground/10 rounded-2xl bg-background/30 mt-2 text-center text-sm font-semibold text-foreground/40 transition-colors hover:border-foreground/20 hover:text-foreground/50">
              Drop a habit here
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  );
}

export default function EisenhowerMatrix({ initialHabits }: { initialHabits: any[] }) {
  const router = useRouter();
  const [items, setItems] = useState<{ [key: string]: any[] }>({
    q1: [], q2: [], q3: [], q4: []
  });
  const [activeId, setActiveId] = useState<string | null>(null);
  const [droppedId, setDroppedId] = useState<string | null>(null);

  useEffect(() => {
    const mapped = { q1: [], q2: [], q3: [], q4: [] } as any;
    
    initialHabits.forEach((habit) => {
      const imp = habit.importance || 3;
      const urg = habit.urgency || 3;
      if (imp >= 4 && urg >= 4) mapped.q1.push(habit);
      else if (imp >= 4 && urg <= 3) mapped.q2.push(habit);
      else if (imp <= 3 && urg >= 4) mapped.q3.push(habit);
      else mapped.q4.push(habit);
    });
    
    setItems(mapped);
  }, [initialHabits]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const findContainer = (id: string) => {
    if (id in items) return id;
    return Object.keys(items).find(key => items[key].find(item => item._id === id));
  };

  const handleDragStart = (event: any) => {
    setActiveId(event.active.id);
  };

  const handleDragOver = (event: any) => {
    const { active, over } = event;
    if (!over) return;

    const activeContainer = findContainer(active.id);
    const overContainer = findContainer(over.id);

    if (!activeContainer || !overContainer || activeContainer === overContainer) {
      return;
    }

    setItems((prev) => {
      const activeItems = prev[activeContainer];
      const overItems = prev[overContainer];
      const activeIndex = activeItems.findIndex(i => i._id === active.id);
      const overIndex = over.id in prev ? overItems.length + 1 : overItems.findIndex(i => i._id === over.id);

      return {
        ...prev,
        [activeContainer]: activeItems.filter(i => i._id !== active.id),
        [overContainer]: [
          ...overItems.slice(0, overIndex),
          activeItems[activeIndex],
          ...overItems.slice(overIndex, overItems.length)
        ]
      };
    });
  };

  const handleDragEnd = async (event: any) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeContainer = findContainer(active.id);
    const overContainer = findContainer(over.id);

    if (!activeContainer || !overContainer) return;

    if (activeContainer === overContainer) {
      const activeIndex = items[activeContainer].findIndex(i => i._id === active.id);
      const overIndex = items[overContainer].findIndex(i => i._id === over.id);

      if (activeIndex !== overIndex) {
        setItems(items => ({
          ...items,
          [overContainer]: arrayMove(items[overContainer], activeIndex, overIndex)
        }));
      }
    }

    // Assign final Quadrant properties
    const finalContainer = overContainer;
    let imp = 3, urg = 3;
    if(finalContainer === "q1") { imp = 5; urg = 5; }
    if(finalContainer === "q2") { imp = 5; urg = 1; }
    if(finalContainer === "q3") { imp = 1; urg = 5; }
    if(finalContainer === "q4") { imp = 1; urg = 1; }

    try {
      await fetch(`/api/habits/${active.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ importance: imp, urgency: urg })
      });
      setDroppedId(active.id);
      setTimeout(() => setDroppedId(null), 500);
      router.refresh();
    } catch (err) {
       console.error("Failed to update habit matrix location", err);
    }
  };

  const getActiveHabit = () => {
    if (!activeId) return null;
    for (const key in items) {
      const match = items[key].find(i => i._id === activeId);
      if (match) return match;
    }
    return null;
  };

  if(!initialHabits || initialHabits.length === 0) return null;

  return (
    <div className="mt-8 bg-card p-6 lg:p-10 rounded-3xl shadow-sm border border-border">
      <div className="mb-8">
         <h2 className="text-2xl lg:text-3xl font-black flex items-center gap-3 text-foreground tracking-tight">
           Habit Matrix 
           <span className="text-[10px] font-bold bg-primary/10 text-primary px-3 py-1 rounded-full border border-primary/20 tracking-widest uppercase">Drag & Drop</span>
         </h2>
         <p className="text-foreground/60 text-sm mt-1.5 font-medium">Prioritize your systems using the Eisenhower method. Drag habits to move them.</p>
      </div>
      
      <DndContext 
        sensors={sensors} 
        collisionDetection={closestCorners} 
        onDragStart={handleDragStart} 
        onDragOver={handleDragOver} 
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 relative">
          <div className="absolute top-1/2 left-0 w-full h-[1px] bg-border/40 hidden md:block" />
          <div className="absolute left-1/2 top-0 h-full w-[1px] bg-border/40 hidden md:block" />
          
          <QuadrantContainer 
            id="q1" 
            title="Q1: Firefighting" 
            subtitle="Urgent & Important" 
            bgColor="bg-card border-l-4 border-l-destructive hover:bg-destructive/5" 
            icon={AlertTriangle} 
            items={items.q1} 
            droppedId={droppedId}
          />
          <QuadrantContainer 
            id="q2" 
            title="Q2: Deep Work" 
            subtitle="Important, Not Urgent" 
            bgColor="bg-card border-l-4 border-l-primary hover:bg-primary/5" 
            icon={Eye} 
            items={items.q2} 
            droppedId={droppedId}
          />
          <QuadrantContainer 
            id="q3" 
            title="Q3: Distractions" 
            subtitle="Urgent, Not Important" 
            bgColor="bg-card border-l-4 border-l-orange-500 hover:bg-orange-500/5" 
            icon={AlertCircle} 
            items={items.q3} 
            droppedId={droppedId}
          />
          <QuadrantContainer 
            id="q4" 
            title="Q4: Time Wasters" 
            subtitle="Neither" 
            bgColor="bg-card border-l-4 border-l-foreground/30 hover:bg-secondary/5" 
            icon={Coffee} 
            items={items.q4} 
            droppedId={droppedId}
          />
        </div>
        <DragOverlay dropAnimation={{
          duration: 300,
          easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
        }}>
          {activeId ? <HabitCard habit={getActiveHabit()} isOverlay={true} /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
