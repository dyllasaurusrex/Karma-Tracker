import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuth, useKarma } from '@/lib/karma';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Plus, Minus, LogOut, History, Award } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import bgImage from '@assets/generated_images/ethereal_abstract_background_with_soft_cream_and_gold_gradients.png';

export default function HomePage() {
  const { user, logout } = useAuth();
  const { todayCount, totalCount, addKarma, records } = useKarma();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!user) {
      setLocation('/auth');
    }
  }, [user, setLocation]);

  if (!user) return null;

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-background text-foreground flex flex-col">
       {/* Background */}
       <div 
        className="absolute inset-0 z-0 opacity-40 mix-blend-multiply pointer-events-none"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      
      {/* Header */}
      <header className="relative z-10 p-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-serif font-bold text-xl">
            K
          </div>
          <span className="font-serif text-xl font-medium tracking-wide">Karma</span>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full">
              <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                <AvatarImage src={`https://api.dicebear.com/7.x/notionists/svg?seed=${user.username}`} alt={user.username} />
                <AvatarFallback>{user.username[0].toUpperCase()}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user.username}</p>
                <p className="text-xs leading-none text-muted-foreground">
                  Mindful Traveler
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative z-10 flex flex-col items-center justify-center p-6 pb-20">
        
        {/* Total Count (Small) */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <span className="text-sm uppercase tracking-widest text-muted-foreground font-medium flex items-center justify-center gap-2">
            <Award className="w-4 h-4" /> Lifetime Karma
          </span>
          <div className="text-3xl font-serif mt-1 text-foreground/80">{totalCount > 0 ? '+' : ''}{totalCount}</div>
        </motion.div>

        {/* Daily Counter (Big) */}
        <div className="relative mb-16">
          <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full transform scale-150" />
          <motion.div
            key={todayCount}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="relative"
          >
            <h1 className={`text-[10rem] leading-none font-serif font-light tabular-nums tracking-tighter
              ${todayCount > 0 ? 'text-primary' : todayCount < 0 ? 'text-muted-foreground' : 'text-foreground'}
              drop-shadow-sm
            `}>
              {todayCount > 0 ? '+' : ''}{todayCount}
            </h1>
          </motion.div>
          <p className="text-center text-muted-foreground mt-4 font-medium uppercase tracking-widest text-sm">
            Today's Balance
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-12">
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <Button
              onClick={() => addKarma(-1)}
              variant="outline"
              size="icon"
              className="w-20 h-20 rounded-full border-2 hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive transition-all duration-300 shadow-sm"
            >
              <Minus className="w-8 h-8" />
              <span className="sr-only">Decrease Karma</span>
            </Button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <Button
              onClick={() => addKarma(1)}
              size="icon"
              className="w-24 h-24 rounded-full bg-primary text-primary-foreground shadow-xl hover:shadow-primary/30 hover:bg-primary/90 transition-all duration-300"
            >
              <Plus className="w-10 h-10" />
              <span className="sr-only">Increase Karma</span>
            </Button>
          </motion.div>
        </div>

        {/* Recent History Preview */}
        {records.length > 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-16 w-full max-w-sm"
          >
             <div className="flex items-center gap-2 mb-4 text-sm text-muted-foreground uppercase tracking-wider font-semibold">
               <History className="w-4 h-4" /> Recent Activity
             </div>
             <div className="space-y-2">
               <AnimatePresence mode='popLayout'>
                 {records.slice(-3).reverse().map((record) => (
                   <motion.div
                      key={record.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="glass px-4 py-3 rounded-lg flex justify-between items-center text-sm"
                   >
                     <span className="text-muted-foreground">
                       {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                     </span>
                     <span className={`font-bold ${record.value > 0 ? 'text-primary' : 'text-muted-foreground'}`}>
                       {record.value > 0 ? '+1 Karma' : '-1 Karma'}
                     </span>
                   </motion.div>
                 ))}
               </AnimatePresence>
             </div>
          </motion.div>
        )}

      </main>
    </div>
  );
}
