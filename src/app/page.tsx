
"use client"

import { AuthProvider, useAuth } from '@/lib/auth-context';
import { AuthForm } from '@/components/auth/AuthForm';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { ListTodo } from 'lucide-react';

function AppContent() {
  const { user } = useAuth();

  if (!user) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-background">
        <div className="mb-8 text-center space-y-2">
          <div className="inline-flex items-center justify-center p-4 bg-primary rounded-2xl shadow-xl shadow-primary/20 mb-4 animate-bounce">
            <ListTodo className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-primary">TaskDaily</h1>
          <p className="text-lg text-muted-foreground font-medium">Simplify your day, amplify your output.</p>
        </div>
        <AuthForm />
        
        <footer className="mt-12 text-sm text-muted-foreground/60 flex items-center gap-1">
          Made with clarity and Inter font.
        </footer>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <Dashboard />
    </main>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
