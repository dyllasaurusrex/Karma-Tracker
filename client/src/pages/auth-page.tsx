import { useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/lib/karma';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Loader2, Sparkles } from 'lucide-react';
import bgImage from '@assets/generated_images/ethereal_abstract_background_with_soft_cream_and_gold_gradients.png';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const [, setLocation] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username) return;

    setIsLoading(true);
    // Simulate API delay for effect
    setTimeout(() => {
      login(username);
      setIsLoading(false);
      setLocation('/');
    }, 1000);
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
          opacity: 0.8
        }}
      />
      <div className="absolute inset-0 bg-white/30 backdrop-blur-sm z-0" />

      {/* Auth Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="z-10 w-full max-w-md"
      >
        <Card className="glass-card border-none shadow-2xl">
          <CardHeader className="text-center space-y-4 pt-10">
            <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-2">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-4xl font-serif text-foreground">
              {isLogin ? 'Welcome Back' : 'Begin Journey'}
            </CardTitle>
            <CardDescription className="text-base">
              Your daily karma tracker awaits.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pb-10">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  placeholder="Enter your name..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-white/50 border-white/40 focus:bg-white/80 transition-all h-12 text-lg"
                  required
                />
              </div>
              <Button 
                type="submit" 
                className="w-full h-12 text-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300"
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
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm text-muted-foreground hover:text-primary transition-colors underline-offset-4 hover:underline"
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
