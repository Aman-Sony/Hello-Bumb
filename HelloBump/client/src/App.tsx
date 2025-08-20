import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";

import SimpleLogin from "@/pages/simple-login";
import Onboarding from "@/pages/onboarding";
import Dashboard from "@/pages/dashboard";
import AiChat from "@/pages/ai-chat";
import MedicationTracker from "@/pages/medication-tracker";
import SleepTracker from "@/pages/sleep-tracker";
import Diary from "@/pages/diary";
import DoctorMessaging from "@/pages/doctor-messaging";
import DocumentUpload from "@/pages/document-upload";
import DietPlan from "@/pages/diet-plan";
import ExercisePlan from "@/pages/exercise-plan";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-soft-pink to-primary-pink flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <Route path="/" component={SimpleLogin} />
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/onboarding" component={Onboarding} />
          <Route path="/ai-chat" component={AiChat} />
          <Route path="/medications" component={MedicationTracker} />
          <Route path="/sleep" component={SleepTracker} />
          <Route path="/diary" component={Diary} />
          <Route path="/messages" component={DoctorMessaging} />
          <Route path="/documents" component={DocumentUpload} />
          <Route path="/diet" component={DietPlan} />
          <Route path="/exercise" component={ExercisePlan} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
