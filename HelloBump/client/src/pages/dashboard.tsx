import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import ProfileDropdown from "@/components/profile-dropdown";
import DailyAdviceCard from "@/components/daily-advice-card";
import QuickActionCard from "@/components/quick-action-card";
import ProgressChart from "@/components/progress-chart";
import { MessageSquare, Sprout, Activity, Heart, Moon, Pill, Calendar, Baby, Sparkles, Utensils, Apple, Coffee, CheckCircle2, Clock, Play } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  
  // Type assertion to handle user object properties
  const typedUser = user as any;

  // Redirect to onboarding if no profile exists
  useEffect(() => {
    if (typedUser && !typedUser.profile) {
      window.location.href = "/onboarding";
    }
  }, [typedUser]);

  const { data: dailyAdvice } = useQuery<any>({
    queryKey: ["/api/advice/daily"],
    enabled: !!typedUser?.profile,
  });

  const { data: medications } = useQuery<any[]>({
    queryKey: ["/api/medications"],
    enabled: !!typedUser?.profile,
  });

  const { data: sleepLogs } = useQuery<any[]>({
    queryKey: ["/api/sleep"],
    enabled: !!typedUser?.profile,
  });

  if (!typedUser?.profile) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  const profile = typedUser.profile;
  const isPatient = typedUser.userType === "patient";
  const pregnancyWeeks = isPatient ? profile.pregnancyWeeks || 0 : 0;
  const progressPercentage = isPatient ? (pregnancyWeeks / 40) * 100 : 0;

  // Get latest sleep data
  const latestSleep = sleepLogs?.[0];
  const sleepHours = latestSleep?.totalHours || 0;
  const sleepPercentage = (sleepHours / 9) * 100;

  // Calculate medication adherence
  const medicationCount = medications?.length || 0;
  const medicationProgress = medicationCount > 0 ? 75 : 0; // Mock adherence percentage

  return (
    <div className="mobile-container">
      <div className="min-h-screen bg-warm-white pb-4">
        
        {/* Header with Profile Dropdown */}
        <div className="gradient-bg p-6 pb-8 relative">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-white text-xl font-semibold" data-testid="text-greeting">
                Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {typedUser.firstName || 'there'}
              </h1>
              {isPatient && (
                <p className="text-white/80 text-sm" data-testid="text-pregnancy-info">
                  Week {pregnancyWeeks} • {pregnancyWeeks < 13 ? 'First' : pregnancyWeeks < 27 ? 'Second' : 'Third'} Trimester
                </p>
              )}
            </div>
            <div className="relative">
              <button 
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/30"
                data-testid="button-profile"
              >
                <img 
                  src={typedUser.profileImageUrl || "https://via.placeholder.com/48"} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              </button>
              
              <ProfileDropdown 
                isOpen={showProfileDropdown}
                onClose={() => setShowProfileDropdown(false)}
                user={user}
              />
            </div>
          </div>
          
          {/* Baby Progress for Patients */}
          {isPatient && (
            <div className="bg-white/20 backdrop-blur rounded-2xl p-4 mt-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-full bg-white/30 flex items-center justify-center overflow-hidden">
                  <img 
                    src="https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=64&h=64&fit=crop&crop=center" 
                    alt="Pregnancy illustration" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-white text-sm">Your pregnancy journey</p>
                  <p className="text-white text-lg font-semibold" data-testid="text-pregnancy-stage">
                    {pregnancyWeeks < 13 ? "First Trimester" : 
                     pregnancyWeeks < 27 ? "Second Trimester" :
                     pregnancyWeeks < 37 ? "Third Trimester" :
                     "Ready to meet baby!"}
                  </p>
                </div>
                <div className="w-16 h-16 bg-white/30 rounded-full flex items-center justify-center">
                  <Sprout className="text-white text-2xl" />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 -mt-4">
          {/* Today's Tips Card */}
          <DailyAdviceCard advice={dailyAdvice?.generated || []} />

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <Link to="/medications">
              <div className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-semibold text-sm">Medications</h3>
                    <p className="text-white/80 text-xs">{medicationCount} active</p>
                  </div>
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                    <Pill className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="bg-white/20 rounded-full h-2">
                    <div 
                      className="bg-white rounded-full h-2 transition-all duration-500"
                      style={{ width: `${medicationProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            </Link>
            
            <Link to="/sleep">
              <div className="bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-semibold text-sm">Sleep</h3>
                    <p className="text-white/80 text-xs">{sleepHours.toFixed(1)}h last night</p>
                  </div>
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                    <Moon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="bg-white/20 rounded-full h-2">
                    <div 
                      className="bg-white rounded-full h-2 transition-all duration-500"
                      style={{ width: `${Math.min(sleepPercentage, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </Link>
          </div>
          
          {/* Additional Quick Actions */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <Link to="/ai-chat">
              <div className="bg-gradient-to-br from-pink-400 to-primary-pink rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-semibold text-sm">AI Assistant</h3>
                    <p className="text-white/80 text-xs">Chat with SuperMom</p>
                  </div>
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
            </Link>
            
            <Link to="/diary">
              <div className="bg-gradient-to-br from-purple-400 to-violet-500 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-semibold text-sm">Diary</h3>
                    <p className="text-white/80 text-xs">Personal journal</p>
                  </div>
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                    <Heart className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
            </Link>
          </div>

          {/* Diet Plan Section */}
          <Card className="bg-white rounded-2xl soft-shadow mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <Utensils className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Today's Diet Plan</h3>
                    <p className="text-gray-600 text-sm">3 of 6 meals completed</p>
                  </div>
                </div>
                <Link to="/diet">
                  <Button variant="outline" size="sm" className="text-primary-pink border-primary-pink hover:bg-primary-pink hover:text-white">
                    View All
                  </Button>
                </Link>
              </div>

              <div className="mb-4">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Daily Progress</span>
                  <span>50% • 900/1780 calories</span>
                </div>
                <Progress value={50} className="h-2" />
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-xl border border-green-100">
                  <div className="w-12 h-12 rounded-lg overflow-hidden">
                    <img 
                      src="https://images.unsplash.com/photo-1493770348161-369560ae357d?w=48&h=48&fit=crop&crop=center" 
                      alt="Breakfast"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-800 text-sm">Pregnancy Power Breakfast</h4>
                    <p className="text-gray-600 text-xs">8:00 AM • 350 cal</p>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                </div>

                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-12 h-12 rounded-lg overflow-hidden">
                    <img 
                      src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=48&h=48&fit=crop&crop=center" 
                      alt="Lunch"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-800 text-sm">Nutrient-Rich Lunch</h4>
                    <p className="text-gray-600 text-xs">1:00 PM • 420 cal</p>
                  </div>
                  <Clock className="w-5 h-5 text-gray-400" />
                </div>

                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-12 h-12 rounded-lg overflow-hidden">
                    <img 
                      src="https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=48&h=48&fit=crop&crop=center" 
                      alt="Dinner"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-800 text-sm">Wholesome Dinner</h4>
                    <p className="text-gray-600 text-xs">7:00 PM • 480 cal</p>
                  </div>
                  <Clock className="w-5 h-5 text-gray-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Exercise Plan Section */}
          <Card className="bg-white rounded-2xl soft-shadow mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Activity className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Today's Exercise Plan</h3>
                    <p className="text-gray-600 text-sm">2 of 6 exercises completed</p>
                  </div>
                </div>
                <Link to="/exercise">
                  <Button variant="outline" size="sm" className="text-primary-pink border-primary-pink hover:bg-primary-pink hover:text-white">
                    View All
                  </Button>
                </Link>
              </div>

              <div className="mb-4">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Daily Progress</span>
                  <span>33% • 125/315 calories burned</span>
                </div>
                <Progress value={33} className="h-2" />
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                  <div className="w-12 h-12 rounded-lg overflow-hidden">
                    <img 
                      src="https://images.unsplash.com/photo-1544717297-fa95b6ee9643?w=48&h=48&fit=crop&crop=center" 
                      alt="Walking"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-800 text-sm">Prenatal Walking</h4>
                    <p className="text-gray-600 text-xs">20 min • 80 cal</p>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                </div>

                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-12 h-12 rounded-lg overflow-hidden">
                    <img 
                      src="https://images.unsplash.com/photo-1506629905252-f4078329ec39?w=48&h=48&fit=crop&crop=center" 
                      alt="Yoga"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-800 text-sm">Prenatal Yoga</h4>
                    <p className="text-gray-600 text-xs">15 min • 45 cal</p>
                  </div>
                  <Play className="w-5 h-5 text-gray-400" />
                </div>

                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-12 h-12 rounded-lg overflow-hidden">
                    <img 
                      src="https://images.unsplash.com/photo-1530549387789-4c1017266635?w=48&h=48&fit=crop&crop=center" 
                      alt="Swimming"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-800 text-sm">Water Aerobics</h4>
                    <p className="text-gray-600 text-xs">25 min • 120 cal</p>
                  </div>
                  <Clock className="w-5 h-5 text-gray-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Weekly Progress for Patients */}
          {isPatient && (
            <Card className="bg-white rounded-2xl soft-shadow mb-6">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold">Weekly Progress</h3>
                  <span className="text-sm text-gray-500" data-testid="text-week-progress">Week {pregnancyWeeks}/40</span>
                </div>
                
                <ProgressChart 
                  percentage={progressPercentage}
                  label={`${Math.round(progressPercentage)}%`}
                  sublabel="Complete"
                />
                
                <div className="space-y-3 mt-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Current Trimester</span>
                    <span className="text-primary-pink font-medium">
                      {pregnancyWeeks < 13 ? 'First' : pregnancyWeeks < 27 ? 'Second' : 'Third'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Next milestone</span>
                    <span className="font-medium">
                      {pregnancyWeeks < 12 ? 'First ultrasound' :
                       pregnancyWeeks < 20 ? 'Anatomy scan' :
                       pregnancyWeeks < 28 ? 'Glucose test' :
                       pregnancyWeeks < 36 ? 'Group B strep test' :
                       'Birth preparation'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Access Links */}
          <div className="grid grid-cols-2 gap-4 mb-20">
            <Link to="/diary">
              <Card className="bg-white rounded-2xl soft-shadow cursor-pointer hover:scale-105 transition-transform">
                <CardContent className="p-4">
                  <div className="w-12 h-12 bg-soft-pink rounded-2xl flex items-center justify-center mb-3">
                    <i className="fas fa-book text-primary-pink"></i>
                  </div>
                  <h4 className="font-semibold text-sm mb-1">Personal Diary</h4>
                  <p className="text-gray-600 text-xs">Record your journey</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/messages">
              <Card className="bg-white rounded-2xl soft-shadow cursor-pointer hover:scale-105 transition-transform">
                <CardContent className="p-4">
                  <div className="w-12 h-12 bg-soft-pink rounded-2xl flex items-center justify-center mb-3">
                    <MessageSquare className="text-primary-pink" size={20} />
                  </div>
                  <h4 className="font-semibold text-sm mb-1">Doctor Messages</h4>
                  <p className="text-gray-600 text-xs">Secure communication</p>
                </CardContent>
              </Card>
            </Link>
          </div>

          {/* AI Assistant Floating Button */}
          <Link to="/ai-chat">
            <div className="fixed bottom-6 right-6 z-50">
              <Button 
                size="lg" 
                className="w-16 h-16 bg-primary-pink rounded-full shadow-lg hover:bg-deep-pink transition-colors"
                data-testid="button-ai-chat"
              >
                <i className="fas fa-robot text-white text-xl"></i>
              </Button>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
