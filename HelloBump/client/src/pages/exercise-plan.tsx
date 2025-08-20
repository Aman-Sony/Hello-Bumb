import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { 
  ArrowLeft, 
  Play, 
  Pause, 
  CheckCircle2, 
  Clock, 
  Heart,
  Activity,
  Target,
  Zap,
  Timer
} from "lucide-react";

interface Exercise {
  id: string;
  name: string;
  duration: string;
  difficulty: "Easy" | "Moderate" | "Gentle";
  description: string;
  image: string;
  benefits: string[];
  completed: boolean;
  calories: number;
}

export default function ExercisePlan() {
  const { user } = useAuth();
  const typedUser = user as any;
  
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);
  const [activeExercise, setActiveExercise] = useState<string | null>(null);
  
  const pregnancyWeeks = typedUser?.profile?.pregnancyWeeks || 24;
  
  const exercisePlan: Exercise[] = [
    {
      id: "walking",
      name: "Prenatal Walking",
      duration: "20 min",
      difficulty: "Easy",
      description: "Gentle walk to improve circulation and maintain fitness",
      image: "https://images.unsplash.com/photo-1544717297-fa95b6ee9643?w=200&h=150&fit=crop&crop=center",
      benefits: ["Improves circulation", "Reduces swelling", "Boosts mood"],
      completed: completedExercises.includes("walking"),
      calories: 80
    },
    {
      id: "prenatal-yoga",
      name: "Prenatal Yoga",
      duration: "15 min",
      difficulty: "Gentle",
      description: "Gentle stretches and breathing exercises for relaxation",
      image: "https://images.unsplash.com/photo-1506629905252-f4078329ec39?w=200&h=150&fit=crop&crop=center",
      benefits: ["Increases flexibility", "Reduces stress", "Improves sleep"],
      completed: completedExercises.includes("prenatal-yoga"),
      calories: 45
    },
    {
      id: "swimming",
      name: "Water Aerobics",
      duration: "25 min",
      difficulty: "Moderate",
      description: "Low-impact full body workout in water",
      image: "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=200&h=150&fit=crop&crop=center",
      benefits: ["Joint support", "Full body workout", "Cooling effect"],
      completed: completedExercises.includes("swimming"),
      calories: 120
    },
    {
      id: "pelvic-floor",
      name: "Pelvic Floor Exercises",
      duration: "10 min",
      difficulty: "Easy",
      description: "Kegel exercises to strengthen pelvic muscles",
      image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=200&h=150&fit=crop&crop=center",
      benefits: ["Strengthens core", "Prepares for birth", "Prevents incontinence"],
      completed: completedExercises.includes("pelvic-floor"),
      calories: 25
    },
    {
      id: "stretching",
      name: "Gentle Stretching",
      duration: "12 min",
      difficulty: "Easy",
      description: "Simple stretches to relieve tension and maintain flexibility",
      image: "https://images.unsplash.com/photo-1599447421416-3414500d18a5?w=200&h=150&fit=crop&crop=center",
      benefits: ["Relieves back pain", "Improves posture", "Increases flexibility"],
      completed: completedExercises.includes("stretching"),
      calories: 30
    },
    {
      id: "breathing",
      name: "Breathing Exercises",
      duration: "8 min",
      difficulty: "Gentle",
      description: "Deep breathing techniques for relaxation and preparation",
      image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=200&h=150&fit=crop&crop=center",
      benefits: ["Reduces anxiety", "Improves oxygen flow", "Labor preparation"],
      completed: completedExercises.includes("breathing"),
      calories: 15
    }
  ];

  const totalCalories = exercisePlan.reduce((sum, exercise) => sum + exercise.calories, 0);
  const completedCalories = exercisePlan
    .filter(exercise => completedExercises.includes(exercise.id))
    .reduce((sum, exercise) => sum + exercise.calories, 0);
  
  const progressPercentage = (completedCalories / totalCalories) * 100;

  const toggleExerciseCompletion = (exerciseId: string) => {
    setCompletedExercises(prev => 
      prev.includes(exerciseId) 
        ? prev.filter(id => id !== exerciseId)
        : [...prev, exerciseId]
    );
    setActiveExercise(null);
  };

  const toggleActiveExercise = (exerciseId: string) => {
    setActiveExercise(prev => prev === exerciseId ? null : exerciseId);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy": return "bg-green-100 text-green-600";
      case "Moderate": return "bg-yellow-100 text-yellow-600";
      case "Gentle": return "bg-blue-100 text-blue-600";
      default: return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="mobile-container">
      <div className="min-h-screen bg-warm-white">
        
        {/* Header */}
        <div className="gradient-bg p-6 text-center relative">
          <Link to="/" className="absolute left-6 top-6 text-white hover:text-white/80 transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div className="flex flex-col items-center space-y-2">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <Activity className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-white text-xl font-semibold" data-testid="page-title">Exercise Plan</h1>
            <p className="text-white/80 text-sm" data-testid="page-subtitle">Safe workouts for week {pregnancyWeeks}</p>
          </div>
        </div>

        <div className="px-6 -mt-4 pb-6">
          
          {/* Progress Summary */}
          <Card className="bg-white rounded-2xl soft-shadow mb-6 card-hover">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-800">Today's Activity</h3>
                  <p className="text-gray-600 text-sm">{completedExercises.length} of {exercisePlan.length} exercises completed</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary-pink">{completedCalories}</p>
                  <p className="text-gray-600 text-xs">of {totalCalories} calories burned</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Daily Goal Progress</span>
                  <span>{Math.round(progressPercentage)}%</span>
                </div>
                <Progress value={progressPercentage} className="h-3" />
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-100">
                <div className="text-center">
                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-1">
                    <Timer className="w-5 h-5 text-purple-500" />
                  </div>
                  <p className="text-xs text-gray-600">Duration</p>
                  <p className="text-sm font-semibold text-gray-800">90 min</p>
                </div>
                <div className="text-center">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-1">
                    <Target className="w-5 h-5 text-green-500" />
                  </div>
                  <p className="text-xs text-gray-600">Intensity</p>
                  <p className="text-sm font-semibold text-gray-800">Low-Mod</p>
                </div>
                <div className="text-center">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-1">
                    <Heart className="w-5 h-5 text-red-500" />
                  </div>
                  <p className="text-xs text-gray-600">Benefits</p>
                  <p className="text-sm font-semibold text-gray-800">High</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Exercise Plan */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Today's Workout Plan</h2>
            
            {exercisePlan.map((exercise, index) => (
              <Card 
                key={exercise.id} 
                className={`rounded-2xl transition-all duration-300 hover:shadow-lg ${
                  exercise.completed 
                    ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200' 
                    : activeExercise === exercise.id
                    ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200'
                    : 'bg-white border-gray-200'
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4">
                    
                    {/* Exercise Image */}
                    <div className="relative">
                      <div className="w-16 h-16 rounded-xl overflow-hidden">
                        <img 
                          src={exercise.image} 
                          alt={exercise.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {exercise.completed && (
                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4 text-white" />
                        </div>
                      )}
                      {activeExercise === exercise.id && !exercise.completed && (
                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                          <Play className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>

                    {/* Exercise Info */}
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-gray-800 text-sm">{exercise.name}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(exercise.difficulty)}`}>
                          {exercise.difficulty}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-3 text-xs text-gray-500 mb-2">
                        <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{exercise.duration}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Zap className="w-3 h-3" />
                          <span>{exercise.calories} cal</span>
                        </div>
                      </div>
                      
                      <p className="text-xs text-gray-600 mb-2">{exercise.description}</p>
                      
                      {/* Benefits */}
                      <div className="flex flex-wrap gap-1">
                        {exercise.benefits.slice(0, 2).map((benefit, idx) => (
                          <span key={idx} className="bg-pink-100 text-pink-700 text-xs px-2 py-1 rounded-full">
                            {benefit}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col space-y-2">
                      <Button
                        onClick={() => toggleActiveExercise(exercise.id)}
                        variant="outline"
                        size="sm"
                        className={`${
                          activeExercise === exercise.id 
                            ? 'border-blue-500 text-blue-600 hover:bg-blue-50' 
                            : 'border-primary-pink text-primary-pink hover:bg-primary-pink hover:text-white'
                        } transition-all duration-200`}
                        data-testid={`button-start-${exercise.id}`}
                      >
                        {activeExercise === exercise.id ? (
                          <>
                            <Pause className="w-3 h-3 mr-1" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3 mr-1" />
                            Start
                          </>
                        )}
                      </Button>
                      
                      <Button
                        onClick={() => toggleExerciseCompletion(exercise.id)}
                        variant={exercise.completed ? "default" : "outline"}
                        size="sm"
                        className={`${
                          exercise.completed 
                            ? 'bg-green-500 hover:bg-green-600 text-white' 
                            : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                        } transition-all duration-200`}
                        data-testid={`button-complete-${exercise.id}`}
                      >
                        {exercise.completed ? "Done" : "Complete"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Safety Tips */}
          <Card className="bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl mt-6 border-orange-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-orange-600 text-lg flex items-center space-x-2">
                <Heart className="w-5 h-5" />
                <span>Exercise Safety Tips</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                  <p>Stop if you feel dizzy, short of breath, or experience pain</p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                  <p>Stay hydrated and avoid exercising in hot weather</p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                  <p>Always consult your doctor before starting any exercise routine</p>
                </div>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}