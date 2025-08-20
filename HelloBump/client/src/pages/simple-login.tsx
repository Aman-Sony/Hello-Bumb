import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { Heart, Baby, Users } from "lucide-react";

export default function SimpleLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState<"patient" | "bystander">("patient");
  const [, setLocation] = useLocation();
  const { login } = useAuth();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(username, password)) {
      setLocation("/");
    }
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        
        {/* Welcome Header */}
        <div className="text-center space-y-4">
          <div className="mx-auto w-20 h-20 bg-white/20 rounded-full flex items-center justify-center float">
            <Heart className="w-10 h-10 text-white pulse-glow" />
          </div>
          <div className="bounce-in">
            <h1 className="text-3xl font-bold text-white">HelloBump</h1>
            <p className="text-white/80 text-sm">Your pregnancy companion</p>
          </div>
        </div>

        {/* Login Card */}
        <Card className="border-0 shadow-2xl">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-2xl text-gray-800">Welcome Back</CardTitle>
            <p className="text-gray-600 text-sm">Enter any username and password to continue</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleLogin} className="space-y-4">
              
              {/* User Type Selection */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setUserType("patient")}
                  className={`flex items-center justify-center gap-2 p-3 rounded-md transition-all ${
                    userType === "patient" 
                      ? "bg-primary-pink text-white shadow-md" 
                      : "text-gray-600 hover:bg-gray-200"
                  }`}
                  data-testid="button-usertype-patient"
                >
                  <Baby className="w-4 h-4" />
                  <span className="text-sm font-medium">Patient</span>
                </button>
                <button
                  type="button"
                  onClick={() => setUserType("bystander")}
                  className={`flex items-center justify-center gap-2 p-3 rounded-md transition-all ${
                    userType === "bystander" 
                      ? "bg-primary-pink text-white shadow-md" 
                      : "text-gray-600 hover:bg-gray-200"
                  }`}
                  data-testid="button-usertype-bystander"
                >
                  <Users className="w-4 h-4" />
                  <span className="text-sm font-medium">Partner</span>
                </button>
              </div>

              <div className="space-y-3">
                <Input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-12 border-gray-300 focus:border-primary-pink"
                  data-testid="input-username"
                  required
                />
                <Input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 border-gray-300 focus:border-primary-pink"
                  data-testid="input-password"
                  required
                />
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 bg-primary-pink hover:bg-primary-pink/90 text-white font-medium"
                data-testid="button-login"
              >
                Sign In
              </Button>
            </form>

            <div className="text-center">
              <p className="text-xs text-gray-500 mt-4">
                Demo mode: Enter any username and password
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Features Preview */}
        <div className="grid grid-cols-3 gap-4 mt-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <p className="text-white/80 text-xs">AI Assistant</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
              <Baby className="w-6 h-6 text-white" />
            </div>
            <p className="text-white/80 text-xs">Track Progress</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
              <Users className="w-6 h-6 text-white" />
            </div>
            <p className="text-white/80 text-xs">Family Support</p>
          </div>
        </div>
      </div>
    </div>
  );
}