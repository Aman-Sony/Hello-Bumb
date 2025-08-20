import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, User } from "lucide-react";
// Logo removed as requested

export default function Landing() {
  const handlePatientLogin = () => {
    window.location.href = "/api/login";
  };

  const handleBystanderLogin = () => {
    // For now, redirect to same login but with a parameter
    // In production, you might want different flows
    window.location.href = "/api/login";
  };

  return (
    <div className="mobile-container">
      <div className="min-h-screen gradient-bg flex flex-col justify-center p-6 relative">
        {/* Title Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-8">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mb-6">
              <Heart className="w-10 h-10 text-white" />
            </div>
          </div>
          <div className="text-white">
            <h1 className="text-4xl font-bold mb-3" data-testid="app-title">HelloBump</h1>
            <p className="text-white/80 text-lg" data-testid="app-subtitle">Your Smart Pregnancy Assistant</p>
          </div>
        </div>

        {/* Login Options */}
        <div className="space-y-4">
          <Button 
            onClick={handlePatientLogin}
            className="w-full bg-white text-primary-pink py-4 rounded-2xl font-semibold text-lg soft-shadow hover:bg-white/90"
            data-testid="button-patient-login"
          >
            <User className="mr-2 h-5 w-5" />
            Login as Patient
          </Button>
          
          <Button 
            onClick={handleBystanderLogin}
            variant="outline"
            className="w-full bg-white/20 backdrop-blur text-white border-2 border-white/30 py-4 rounded-2xl font-semibold text-lg hover:bg-white/30"
            data-testid="button-bystander-login"
          >
            <Heart className="mr-2 h-5 w-5" />
            Login as Partner/Family
          </Button>
        </div>

        {/* Footer Message */}
        <p className="text-white/70 text-center mt-8 text-sm" data-testid="text-footer-message">
          Your journey, our support. Every step of the way.
        </p>

        {/* Features Preview */}
        <div className="mt-12 space-y-4">
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="fas fa-robot text-white"></i>
                </div>
                <div>
                  <h3 className="text-white font-semibold text-sm">AI Assistant</h3>
                  <p className="text-white/70 text-xs">24/7 pregnancy support with SuperMom</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="fas fa-chart-line text-white"></i>
                </div>
                <div>
                  <h3 className="text-white font-semibold text-sm">Progress Tracking</h3>
                  <p className="text-white/70 text-xs">Monitor sleep, medications, and wellness</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="fas fa-stethoscope text-white"></i>
                </div>
                <div>
                  <h3 className="text-white font-semibold text-sm">Doctor Connection</h3>
                  <p className="text-white/70 text-xs">Secure messaging with healthcare providers</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
