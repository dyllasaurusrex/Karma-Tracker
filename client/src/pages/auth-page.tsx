import { useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/lib/karma';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Loader2, Sparkles, Eye, EyeOff } from 'lucide-react';
import bgImage from '@assets/generated_images/dark_moody_ethereal_background_with_deep_navy_and_gold_gradients.png';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login, register } = useAuth();
  const [, setLocation] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;

    setIsLoading(true);
    
    // Simulate API delay for effect
    setTimeout(() => {
      let success = false;
      if (isLogin) {
        success = login(username, password);
      } else {
        success = register(username, password);
      }

      setIsLoading(false);
      
      if (success) {
        setLocation('/');
      }
    }, 800);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden bg-background">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 1
        }}
      />
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-0" />

      {/* Auth Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="z-10 w-full max-w-md"
      >
        <Card className="glass-card bg-black/30 border-white/10 shadow-2xl text-white">
          <CardHeader className="text-center space-y-4 pt-10">
            <div className="mx-auto bg-primary/20 w-16 h-16 rounded-full flex items-center justify-center mb-2 border border-white/10 backdrop-blur-md">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-4xl font-serif text-white">
              {isLogin ? 'Welcome Back' : 'Begin Journey'}
            </CardTitle>
            <CardDescription className="text-base text-white/70">
              Your daily karma tracker awaits.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pb-10">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-white/90">Username</Label>
                <Input
                  id="username"
                  placeholder="Enter your name..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-white/10 border-white/20 focus:bg-white/20 transition-all h-12 text-lg text-white placeholder:text-white/30"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password"className="text-white/90">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password..."
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-white/10 border-white/20 focus:bg-white/20 transition-all h-12 text-lg pr-10 text-white placeholder:text-white/30"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 text-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300 mt-2 bg-primary text-primary-foreground hover:bg-primary/90"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  isLogin ? 'Sign In' : 'Create Account'
                )}
              </Button>
            </form>
            
            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setUsername('');
                  setPassword('');
                }}
                className="text-sm text-white/60 hover:text-primary transition-colors underline-offset-4 hover:underline"
              >
                {isLogin ? "Don't have an account? Join us." : "Already have an account? Sign in."}
              </button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
