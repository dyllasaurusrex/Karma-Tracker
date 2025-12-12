import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth, useKarma } from '@/lib/karma';
import { getDailyAffirmation } from '@/lib/affirmations';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Minus, LogOut, History, Award, User as UserIcon, Camera } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import bgImage from '@assets/generated_images/dark_moody_ethereal_background_with_deep_navy_and_gold_gradients.png';

export default function HomePage() {
  const { user, logout, updateAvatar } = useAuth();
  const { todayCount, totalCount, addKarma, records } = useKarma();
  const [, setLocation] = useLocation();
  const [affirmation, setAffirmation] = useState('');
  const [isAvatarDialogOpen, setIsAvatarDialogOpen] = useState(false);
  const [newAvatarUrl, setNewAvatarUrl] = useState('');

  useEffect(() => {
    if (!user) {
      setLocation('/auth');
    } else {
        setAffirmation(getDailyAffirmation());
    }
  }, [user, setLocation]);

  if (!user) return null;

  const handleAvatarUpdate = (e: React.FormEvent) => {
      e.preventDefault();
      if (newAvatarUrl) {
          updateAvatar(newAvatarUrl);
          setIsAvatarDialogOpen(false);
          setNewAvatarUrl('');
      }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-background text-foreground flex flex-col font-sans">
       {/* Background */}
       <div 
        className="absolute inset-0 z-0 opacity-100 mix-blend-normal pointer-events-none"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      {/* Overlay for readability if needed, but the image is dark moody so maybe just a light gradient at bottom */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/60 pointer-events-none z-0" />
      
      {/* Header */}
      <header className="relative z-10 p-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 backdrop-blur-md border border-white/10 flex items-center justify-center text-primary font-serif font-bold text-xl shadow-lg">
            K
          </div>
          <span className="font-serif text-xl font-medium tracking-wide text-white/90">Karma</span>
        </div>

        <div className="flex items-center gap-4">
            <span className="hidden md:inline-block font-serif text-3xl text-primary font-medium pr-2 tracking-wide">
                Hello, {user.username}
            </span>
            <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-12 w-12 rounded-full p-0 overflow-hidden border-2 border-white/20 hover:border-primary/50 transition-colors">
                <Avatar className="h-full w-full">
                    <AvatarImage src={user.avatarUrl || `https://api.dicebear.com/7.x/notionists/svg?seed=${user.username}`} alt={user.username} className="object-cover" />
                    <AvatarFallback>{user.username[0].toUpperCase()}</AvatarFallback>
                </Avatar>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 glass-card border-white/10 text-foreground" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                    <p className="text-lg font-script text-primary">{user.username}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                    Mindful Traveler
                    </p>
                </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem onClick={() => setIsAvatarDialogOpen(true)} className="cursor-pointer focus:bg-white/10">
                    <Camera className="mr-2 h-4 w-4" />
                    <span>Change Photo</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logout} className="cursor-pointer focus:bg-white/10 text-destructive focus:text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative z-10 flex flex-col items-center justify-center p-6 pb-20">
        
        {/* Daily Affirmation */}
        <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8 text-center max-w-lg mx-auto"
        >
            <p className="text-lg md:text-xl font-serif italic text-white leading-relaxed drop-shadow-md">
                "{affirmation}"
            </p>
        </motion.div>

        {/* Total Count (Small) */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 text-center"
        >
          <span className="text-base uppercase tracking-[0.2em] text-white/90 font-medium flex items-center justify-center gap-2 drop-shadow-sm">
            <Award className="w-4 h-4" /> Lifetime Karma
          </span>
          <div className="text-5xl font-serif mt-2 text-white drop-shadow-lg font-medium">{totalCount > 0 ? '+' : ''}{totalCount}</div>
        </motion.div>

        {/* Daily Counter (Big) */}
        <div className="relative mb-16 flex flex-col items-center justify-center w-full">
          <div className="absolute inset-0 bg-primary/20 blur-[80px] rounded-full transform scale-110 pointer-events-none" />
          <motion.div
            key={todayCount}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="relative flex items-center justify-center"
          >
            <h1 className={`text-[12rem] md:text-[14rem] leading-none font-serif font-light tabular-nums tracking-tighter text-center
              ${todayCount > 0 ? 'text-primary drop-shadow-[0_0_30px_rgba(234,179,8,0.5)]' : todayCount < 0 ? 'text-white/80' : 'text-white'}
              transition-colors duration-500
            `}>
              {todayCount > 0 ? '+' : ''}{todayCount}
            </h1>
          </motion.div>
          <p className="text-center text-white/90 mt-4 font-medium uppercase tracking-[0.25em] text-lg relative z-10 drop-shadow-sm">
            Today's Balance
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-16">
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <Button
              onClick={() => addKarma(-1)}
              variant="outline"
              size="icon"
              className="w-24 h-24 rounded-full border-2 border-white/20 bg-black/20 text-white hover:bg-destructive/20 hover:border-destructive/50 hover:text-destructive transition-all duration-300 backdrop-blur-sm"
            >
              <Minus className="w-10 h-10" />
              <span className="sr-only">Decrease Karma</span>
            </Button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <Button
              onClick={() => addKarma(1)}
              size="icon"
              className="w-28 h-28 rounded-full bg-primary text-primary-foreground shadow-[0_0_40px_rgba(234,179,8,0.4)] hover:shadow-[0_0_60px_rgba(234,179,8,0.6)] hover:bg-primary/90 transition-all duration-300 border-4 border-black/10"
            >
              <Plus className="w-12 h-12" />
              <span className="sr-only">Increase Karma</span>
            </Button>
          </motion.div>
        </div>

        {/* Recent History Preview */}
        {records.length > 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-20 w-full max-w-sm"
          >
             <div className="flex items-center gap-2 mb-4 text-xs text-white/40 uppercase tracking-widest font-semibold justify-center">
               <History className="w-3 h-3" /> Recent Activity
             </div>
             <div className="space-y-2">
               <AnimatePresence mode='popLayout'>
                 {records.slice(-3).reverse().map((record) => (
                   <motion.div
                      key={record.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="glass bg-white/5 border-white/10 px-4 py-3 rounded-lg flex justify-between items-center text-sm backdrop-blur-md"
                   >
                     <span className="text-white/60 font-mono text-xs">
                       {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                     </span>
                     <span className={`font-bold ${record.value > 0 ? 'text-primary' : 'text-white/60'}`}>
                       {record.value > 0 ? '+1 Karma' : '-1 Karma'}
                     </span>
                   </motion.div>
                 ))}
               </AnimatePresence>
             </div>
          </motion.div>
        )}
      </main>

      {/* Avatar Dialog */}
      <Dialog open={isAvatarDialogOpen} onOpenChange={setIsAvatarDialogOpen}>
        <DialogContent className="glass-card bg-black/80 border-white/10 text-white sm:max-w-md">
            <DialogHeader>
            <DialogTitle className="font-serif text-2xl">Update Profile Photo</DialogTitle>
            <DialogDescription className="text-white/60">
                Enter a URL for your new profile picture.
            </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAvatarUpdate} className="space-y-4 py-4">
                <div className="space-y-2">
                    <Label htmlFor="avatar-url" className="text-white/80">Image URL</Label>
                    <Input 
                        id="avatar-url" 
                        value={newAvatarUrl} 
                        onChange={(e) => setNewAvatarUrl(e.target.value)}
                        placeholder="https://..." 
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:bg-white/20"
                    />
                </div>
                <div className="flex justify-center py-4">
                     <Avatar className="h-24 w-24 border-2 border-white/20">
                        <AvatarImage src={newAvatarUrl || user.avatarUrl} className="object-cover" />
                        <AvatarFallback className="bg-white/10 text-white/50">Preview</AvatarFallback>
                    </Avatar>
                </div>
                <DialogFooter>
                    <Button type="button" variant="ghost" onClick={() => setIsAvatarDialogOpen(false)} className="text-white/60 hover:text-white hover:bg-white/10">Cancel</Button>
                    <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">Save Changes</Button>
                </DialogFooter>
            </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
