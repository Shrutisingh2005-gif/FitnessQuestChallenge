import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/lib/auth";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Home from "@/pages/home";
import Games from "@/pages/games";
import Challenges from "@/pages/challenges";
import Friends from "@/pages/friends";
import Profile from "@/pages/profile";

function AuthenticatedApp() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/games" component={Games} />
      <Route path="/challenges" component={Challenges} />
      <Route path="/friends" component={Friends} />
      <Route path="/profile" component={Profile} />
      <Route component={NotFound} />
    </Switch>
  );
}

function UnauthenticatedApp() {
  return (
    <Switch>
      <Route path="/register" component={Register} />
      <Route path="/login" component={Login} />
      <Route component={Login} />
    </Switch>
  );
}

function AppRouter() {
  const { data: authData, isLoading, error } = useAuth();

  if (isLoading) {
    return (
      <div className="mobile-container">
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="w-16 h-16 gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg animate-pulse-slow">
              <span className="text-white text-2xl">💪</span>
            </div>
            <h2 className="text-xl font-bold text-dark mb-2">GamifyFit</h2>
            <p className="text-gray-600">Loading your fitness journey...</p>
          </div>
        </div>
      </div>
    );
  }

  // If there's an auth error (401), show unauthenticated app
  if (error || !authData?.user) {
    return <UnauthenticatedApp />;
  }

  return <AuthenticatedApp />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AppRouter />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
