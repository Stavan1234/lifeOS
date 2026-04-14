"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Target, Smile, BrainCircuit, Sparkles, Check, ChevronLeft, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { createHabit, updateHabit } from "@/lib/actions/habitActions";
import { useRouter } from "next/navigation";
import { TimePickerInput } from '@/components/ui/time-picker';

const STEPS = [
  { id: 0, title: "Make it Obvious", desc: "Define your habit and exactly when to do it.", icon: Target },
  { id: 1, title: "Make it Attractive", desc: "Pair it with something you already love to do.", icon: Smile },
  { id: 2, title: "Make it Easy", desc: "Scale it down so you can't say no.", icon: BrainCircuit },
  { id: 3, title: "Make it Satisfying", desc: "Choose your instant reward.", icon: Sparkles },
  { id: 4, title: "Review System", desc: "Check your blueprint before saving.", icon: Check }
];

const containerVariants = {
  hidden: { opacity: 0, x: 30 },
  visible: { 
    opacity: 1, x: 0,
    transition: { type: "spring", stiffness: 400, damping: 17, staggerChildren: 0.1 }
  },
  exit: { opacity: 0, x: -30, transition: { duration: 0.2 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 400, damping: 17 } }
};

export default function CreateHabitModal({ 
  userId, 
  habitToEdit, 
  open: controlledOpen, 
  onOpenChange 
}: { 
  userId: string, 
  habitToEdit?: any,
  open?: boolean,
  onOpenChange?: (open: boolean) => void
}) {
  const router = useRouter();
  const [internalOpen, setInternalOpen] = useState(false);
  
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = onOpenChange || setInternalOpen;

  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorName, setErrorName] = useState("");
  
  const [formData, setFormData] = useState({
    name: habitToEdit?.name || "",
    importance: habitToEdit?.importance || 3,
    urgency: habitToEdit?.urgency || 3,
    duration: habitToEdit?.duration || "15-60min",
    cue: habitToEdit?.cue || "",
    temptationBundle: habitToEdit?.temptationBundle || "",
    tinyVersion: habitToEdit?.tinyVersion || "",
    rewardPreference: habitToEdit?.rewardPreference || "Confetti",
    timeOfDay: habitToEdit?.timeOfDay || ""
  });

  const handleNext = () => {
    if (step === 0 && !formData.name.trim()) {
      setErrorName("Hey, your habit needs a name!");
      return;
    }
    setErrorName("");
    if (step < STEPS.length - 1) setStep(s => s + 1);
  };

  const handleBack = () => {
    if (step > 0) setStep(s => s - 1);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      let res;
      if (habitToEdit) {
        res = await updateHabit(habitToEdit._id, formData);
      } else {
        res = await createHabit({
          userId,
          ...formData,
          isActive: true
        });
      }
      
      if (res.success) {
        setOpen(false);
        setTimeout(() => {
          if(!habitToEdit) {
             setStep(0);
             setFormData({ name: "", importance: 3, urgency: 3, duration: "15-60min", cue: "", temptationBundle: "", tinyVersion: "", rewardPreference: "Confetti", timeOfDay: "" });
          }
          router.refresh();
        }, 300);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const CurrentIcon = STEPS[step].icon;

  const inputClass = "w-full rounded-2xl border border-border/80 bg-background/50 p-4 text-base font-semibold text-foreground outline-none transition-all focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/20 hover:border-primary/50 shadow-sm backdrop-blur-sm";

  return (
    <Dialog open={open} onOpenChange={(val) => { 
      setOpen(val); 
      if (!val && !habitToEdit) setTimeout(() => setStep(0), 300); 
    }}>
      {controlledOpen === undefined && (
        <DialogTrigger asChild>
          <motion.button 
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 500, damping: 15 }}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-2.5 px-5 rounded-full flex items-center gap-2 shadow-sm hover:-translate-y-1 z-50">
            <Plus className="w-5 h-5" /> New Habit
          </motion.button>
        </DialogTrigger>
      )}
      
      <DialogContent className="sm:max-w-lg overflow-hidden p-0 rounded-3xl border-border shadow-2xl bg-card">
        
        {/* Header Section */}
        <div className="bg-primary/5 px-8 pt-8 pb-6 border-b border-border/50 relative overflow-hidden">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute -top-16 -right-16 w-64 h-64 bg-primary/20 rounded-full blur-[50px] pointer-events-none" 
          />
          <div className="flex items-center gap-5 relative z-10">
            <div className="bg-background rounded-2xl p-4 shadow-sm border border-border">
              <CurrentIcon className="w-8 h-8 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-extrabold text-foreground tracking-tight">
                {STEPS[step].title}
              </DialogTitle>
              <p className="text-sm font-semibold text-foreground/60 mt-1">{STEPS[step].desc}</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-secondary/50 block mt-8 rounded-full h-2.5 overflow-hidden shadow-inner">
            <motion.div 
              className="bg-primary h-full rounded-full" 
              initial={{ width: 0 }}
              animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              transition={{ ease: "easeInOut", duration: 0.5 }}
            />
          </div>
        </div>
        
        {/* Body Section */}
        <div className="p-8 h-[460px] flex flex-col relative bg-card/80">
          <AnimatePresence mode="wait">
            <motion.div 
              key={step}
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="flex-1 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar"
            >
              
              {step === 0 && (
                 <div className="space-y-6">
                    <motion.div variants={itemVariants}>
                      <label className="text-sm font-bold text-foreground mb-2 block">Habit Name <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        className={inputClass} 
                        placeholder="e.g. Read Every Night" 
                        value={formData.name} 
                        onChange={e => { setFormData({...formData, name: e.target.value}); setErrorName(""); }} 
                      />
                      {errorName && <p className="text-xs text-red-500 mt-2 font-bold">{errorName}</p>}
                    </motion.div>
                    
                    <motion.div variants={itemVariants}>
                      <label className="text-sm font-bold text-foreground mb-2 block">When exactly will you do it? (Cue)</label>
                      <input 
                        type="text" 
                        className={inputClass} 
                        placeholder="After I brush my teeth..." 
                        value={formData.cue} 
                        onChange={e => setFormData({...formData, cue: e.target.value})} 
                      />
                    </motion.div>
                    
                    <motion.div variants={itemVariants} className="grid grid-cols-2 gap-5">
                      <div>
                         <label className="text-sm font-bold text-foreground mb-2 block">Time of Day (Optional)</label>
                         <TimePickerInput 
                           value={formData.timeOfDay} 
                           onChange={(val) => setFormData({...formData, timeOfDay: val})}
                         />
                      </div>
                      <div>
                        <label className="text-sm font-bold text-foreground mb-2 block">Duration</label>
                        <select 
                          className={inputClass + " appearance-none cursor-pointer"} 
                          value={formData.duration} 
                          onChange={e => setFormData({...formData, duration: e.target.value})}
                        >
                           <option value="<15min">Under 15 mins</option>
                           <option value="15-60min">15 - 60 mins</option>
                           <option value=">1hr">Over 1 hour</option>
                        </select>
                      </div>
                    </motion.div>
                    
                    <motion.div variants={itemVariants} className="grid grid-cols-2 gap-5 pt-2">
                      <div className="bg-secondary/10 p-5 rounded-2xl border border-secondary/20 shadow-inner group transition-colors hover:bg-secondary/20">
                        <label className="text-sm font-bold text-foreground mb-3 flex justify-between">
                          Importance <span className="text-primary group-hover:scale-110 transition-transform">{formData.importance}</span>
                        </label>
                        <input type="range" min="1" max="5" className="w-full accent-primary" value={formData.importance} onChange={e => setFormData({...formData, importance: parseInt(e.target.value)})} />
                      </div>
                      <div className="bg-secondary/10 p-5 rounded-2xl border border-secondary/20 shadow-inner group transition-colors hover:bg-secondary/20">
                        <label className="text-sm font-bold text-foreground mb-3 flex justify-between">
                          Urgency <span className="text-orange-500 group-hover:scale-110 transition-transform">{formData.urgency}</span>
                        </label>
                        <input type="range" min="1" max="5" className="w-full accent-orange-500" value={formData.urgency} onChange={e => setFormData({...formData, urgency: parseInt(e.target.value)})} />
                      </div>
                    </motion.div>
                 </div>
              )}

              {step === 1 && (
                 <div className="space-y-6">
                   <motion.div variants={itemVariants} className="bg-gradient-to-r from-primary/10 to-secondary/10 p-6 rounded-2xl border border-primary/20 mb-2 shadow-sm">
                     <p className="text-sm text-foreground/80 leading-relaxed font-medium">
                       The most attractive habits are linked to things we already crave. 
                       <strong className="block mt-2 text-primary"> What guilty pleasure can you pair this with?</strong>
                     </p>
                   </motion.div>
                   <motion.div variants={itemVariants}>
                     <label className="text-sm font-bold text-foreground mb-2 block">Temptation Bundle</label>
                     <textarea 
                        className={inputClass + " min-h-[140px] resize-none"} 
                        placeholder="I will listen to my favourite true crime podcast while I do this..." 
                        value={formData.temptationBundle} 
                        onChange={e => setFormData({...formData, temptationBundle: e.target.value})} 
                     />
                   </motion.div>
                 </div>
              )}

              {step === 2 && (
                 <div className="space-y-6">
                    <motion.div variants={itemVariants} className="bg-gradient-to-r from-primary/10 to-secondary/10 p-6 rounded-2xl border border-primary/20 mb-2 shadow-sm">
                     <p className="text-sm text-foreground/80 leading-relaxed font-medium">
                       A habit must be established before it can be improved. 
                       <strong className="block mt-2 text-primary"> How can you reduce this to a 2-minute version?</strong>
                     </p>
                   </motion.div>
                   <motion.div variants={itemVariants}>
                     <label className="text-sm font-bold text-foreground mb-2 block">Tiny Version</label>
                     <input 
                        type="text" 
                        className={inputClass} 
                        placeholder="Read just 1 page..." 
                        value={formData.tinyVersion} 
                        onChange={e => setFormData({...formData, tinyVersion: e.target.value})} 
                      />
                   </motion.div>
                 </div>
              )}

              {step === 3 && (
                 <div className="space-y-6">
                   <motion.div variants={itemVariants} className="bg-gradient-to-r from-primary/10 to-secondary/10 p-6 rounded-2xl border border-primary/20 mb-2 shadow-sm">
                     <p className="text-sm text-foreground/80 leading-relaxed font-medium">
                       What is immediately rewarded is repeated. 
                       <strong className="block mt-2 text-primary"> Choose your digital celebration.</strong>
                     </p>
                   </motion.div>
                   <motion.div variants={itemVariants}>
                     <label className="text-sm font-bold text-foreground mb-2 block">Reward Preference</label>
                     <select 
                        className={inputClass + " appearance-none cursor-pointer"} 
                        value={formData.rewardPreference} 
                        onChange={e => setFormData({...formData, rewardPreference: e.target.value})}
                      >
                         <option value="Confetti">🎉 Confetti Burst</option>
                         <option value="Quote">💬 Inspirational Quote</option>
                         <option value="Sound">🔔 Success Chime</option>
                     </select>
                   </motion.div>
                 </div>
              )}

              {step === 4 && (
                 <motion.div variants={itemVariants} className="h-full flex flex-col">
                    <div className="flex-1 bg-gradient-to-br from-primary/10 to-secondary/20 rounded-3xl p-6 border border-primary/20 shadow-inner overflow-y-auto">
                        <div className="text-center mb-8 relative">
                          <div className="inline-flex items-center justify-center bg-background p-4 rounded-full shadow-lg mb-4 absolute -top-12 left-1/2 -translate-x-1/2 border border-border">
                            <Sparkles className="w-8 h-8 text-primary" />
                          </div>
                          <h3 className="text-2xl font-black text-foreground mt-6">{formData.name}</h3>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-background/80 p-5 rounded-2xl shadow-sm border border-border/50">
                            <p className="text-[10px] font-black text-primary/70 uppercase tracking-widest mb-1.5">When / Cue</p>
                            <p className="font-bold text-sm">{formData.cue || "Anytime"}</p>
                            {formData.timeOfDay && <p className="font-semibold text-xs text-foreground/60 mt-1.5 bg-secondary/20 inline-block px-2 py-0.5 rounded-md">@ {formData.timeOfDay}</p>}
                          </div>
                          <div className="bg-background/80 p-5 rounded-2xl shadow-sm border border-border/50">
                            <p className="text-[10px] font-black text-primary/70 uppercase tracking-widest mb-1.5">Bundle</p>
                            <p className="font-bold text-sm line-clamp-2">{formData.temptationBundle || "None"}</p>
                          </div>
                          <div className="bg-background/80 p-5 rounded-2xl col-span-2 shadow-sm border border-border/50 ring-1 ring-primary/20">
                            <p className="text-[10px] font-black text-primary/70 uppercase tracking-widest mb-1.5">Tiny Version</p>
                            <p className="font-bold text-sm">{formData.tinyVersion || "No tiny version set"}</p>
                          </div>
                          <div className="bg-background/80 p-5 rounded-2xl shadow-sm border border-border/50">
                            <p className="text-[10px] font-black text-primary/70 uppercase tracking-widest mb-1.5">Time</p>
                            <p className="font-bold text-sm">{formData.duration}</p>
                          </div>
                          <div className="bg-background/80 p-5 rounded-2xl shadow-sm border border-border/50">
                            <p className="text-[10px] font-black text-primary/70 uppercase tracking-widest mb-1.5">Reward</p>
                            <p className="font-bold text-sm">{formData.rewardPreference}</p>
                          </div>
                        </div>
                    </div>
                 </motion.div>
              )}

            </motion.div>
          </AnimatePresence>
          
          {/* Footer Navigation */}
          <div className="pt-6 mt-auto flex items-center justify-between relative z-10">
            <motion.button 
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 500, damping: 15 }}
              onClick={handleBack} 
              disabled={step === 0} 
              className={`p-4 bg-background border border-border rounded-full font-bold flex items-center justify-center hover:bg-secondary/20 shadow-sm transition-all ${step === 0 ? 'opacity-0 pointer-events-none' : 'text-foreground/70'}`}
            >
              <ChevronLeft className="w-6 h-6" />
            </motion.button>
            
            {step < STEPS.length - 1 ? (
              <motion.button 
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 500, damping: 15 }}
                onClick={handleNext} 
                className="bg-primary text-primary-foreground px-8 py-4 rounded-full font-bold hover:shadow-lg hover:shadow-primary/40 flex items-center gap-3 transition-colors duration-200"
              >
                Next Step <ArrowRight className="w-5 h-5" />
              </motion.button>
            ) : (
              <motion.button 
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 500, damping: 15 }}
                onClick={handleSubmit} 
                disabled={isSubmitting} 
                className="bg-foreground text-background px-8 py-4 rounded-full font-extrabold shadow-xl hover:shadow-foreground/30 flex items-center gap-3 transition-colors duration-200"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full animate-spin" />
                ) : (
                  <>
                    {habitToEdit ? "Save Blueprint" : "Lock in Blueprint"} 
                    <Sparkles className="w-5 h-5" />
                  </>
                )}
              </motion.button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
