import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { 
  ArrowLeft, 
  Apple, 
  Coffee, 
  Utensils, 
  Moon, 
  CheckCircle2, 
  Clock, 
  Heart,
  Droplets,
  Zap
} from "lucide-react";

interface MealPlan {
  id: string;
  time: string;
  title: string;
  description: string;
  calories: number;
  image: string;
  nutrients: {
    protein: number;
    carbs: number;
    fats: number;
  };
  completed: boolean;
}

export default function DietPlan() {
  const { user } = useAuth();
  const typedUser = user as any;
  
  const [completedMeals, setCompletedMeals] = useState<string[]>([]);
  
  const dailyMeals: MealPlan[] = [
    {
      id: "breakfast",
      time: "8:00 AM",
      title: "Pregnancy Power Breakfast",
      description: "Oatmeal with berries, nuts and Greek yogurt",
      calories: 350,
      image: "https://images.unsplash.com/photo-1493770348161-369560ae357d?w=200&h=150&fit=crop&crop=center",
      nutrients: { protein: 15, carbs: 45, fats: 12 },
      completed: completedMeals.includes("breakfast")
    },
    {
      id: "morning-snack",
      time: "10:30 AM", 
      title: "Morning Boost",
      description: "Apple slices with almond butter",
      calories: 180,
      image: "https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?w=200&h=150&fit=crop&crop=center",
      nutrients: { protein: 6, carbs: 20, fats: 11 },
      completed: completedMeals.includes("morning-snack")
    },
    {
      id: "lunch",
      time: "1:00 PM",
      title: "Nutrient-Rich Lunch",
      description: "Quinoa salad with grilled chicken and vegetables",
      calories: 420,
      image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200&h=150&fit=crop&crop=center",
      nutrients: { protein: 28, carbs: 35, fats: 18 },
      completed: completedMeals.includes("lunch")
    },
    {
      id: "afternoon-snack",
      time: "4:00 PM",
      title: "Afternoon Energy",
      description: "Greek yogurt with granola and honey",
      calories: 200,
      image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=200&h=150&fit=crop&crop=center",
      nutrients: { protein: 12, carbs: 25, fats: 8 },
      completed: completedMeals.includes("afternoon-snack")
    },
    {
      id: "dinner",
      time: "7:00 PM",
      title: "Wholesome Dinner",
      description: "Baked salmon with sweet potato and steamed broccoli",
      calories: 480,
      image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=200&h=150&fit=crop&crop=center",
      nutrients: { protein: 35, carbs: 40, fats: 20 },
      completed: completedMeals.includes("dinner")
    },
    {
      id: "evening-snack",
      time: "9:00 PM",
      title: "Evening Comfort",
      description: "Warm milk with a small handful of dates",
      calories: 150,
      image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=200&h=150&fit=crop&crop=center",
      nutrients: { protein: 8, carbs: 18, fats: 5 },
      completed: completedMeals.includes("evening-snack")
    }
  ];

  const totalCalories = dailyMeals.reduce((sum, meal) => sum + meal.calories, 0);
  const completedCalories = dailyMeals
    .filter(meal => completedMeals.includes(meal.id))
    .reduce((sum, meal) => sum + meal.calories, 0);
  
  const progressPercentage = (completedCalories / totalCalories) * 100;

  const toggleMealCompletion = (mealId: string) => {
    setCompletedMeals(prev => 
      prev.includes(mealId) 
        ? prev.filter(id => id !== mealId)
        : [...prev, mealId]
    );
  };

  const getMealIcon = (mealId: string) => {
    switch (mealId) {
      case "breakfast": return <Coffee className="w-5 h-5" />;
      case "morning-snack": case "afternoon-snack": return <Apple className="w-5 h-5" />;
      case "lunch": case "dinner": return <Utensils className="w-5 h-5" />;
      case "evening-snack": return <Moon className="w-5 h-5" />;
      default: return <Utensils className="w-5 h-5" />;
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
              <Utensils className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-white text-xl font-semibold" data-testid="page-title">Diet Plan</h1>
            <p className="text-white/80 text-sm" data-testid="page-subtitle">Healthy meals for your pregnancy</p>
          </div>
        </div>

        <div className="px-6 -mt-4 pb-6">
          
          {/* Progress Summary */}
          <Card className="bg-white rounded-2xl soft-shadow mb-6 card-hover">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-800">Today's Progress</h3>
                  <p className="text-gray-600 text-sm">{completedMeals.length} of {dailyMeals.length} meals completed</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary-pink">{completedCalories}</p>
                  <p className="text-gray-600 text-xs">of {totalCalories} calories</p>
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
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-1">
                    <Heart className="w-5 h-5 text-red-500" />
                  </div>
                  <p className="text-xs text-gray-600">Protein</p>
                  <p className="text-sm font-semibold text-gray-800">104g</p>
                </div>
                <div className="text-center">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-1">
                    <Droplets className="w-5 h-5 text-blue-500" />
                  </div>
                  <p className="text-xs text-gray-600">Hydration</p>
                  <p className="text-sm font-semibold text-gray-800">6/8 cups</p>
                </div>
                <div className="text-center">
                  <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-1">
                    <Zap className="w-5 h-5 text-yellow-500" />
                  </div>
                  <p className="text-xs text-gray-600">Energy</p>
                  <p className="text-sm font-semibold text-gray-800">High</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Meal Plans */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Today's Meal Plan</h2>
            
            {dailyMeals.map((meal, index) => (
              <Card 
                key={meal.id} 
                className={`rounded-2xl transition-all duration-300 hover:shadow-lg ${
                  meal.completed 
                    ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200' 
                    : 'bg-white border-gray-200'
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4">
                    
                    {/* Meal Image */}
                    <div className="relative">
                      <div className="w-16 h-16 rounded-xl overflow-hidden">
                        <img 
                          src={meal.image} 
                          alt={meal.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {meal.completed && (
                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>

                    {/* Meal Info */}
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          meal.completed 
                            ? 'bg-green-100 text-green-600' 
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {getMealIcon(meal.id)}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800 text-sm">{meal.title}</h3>
                          <div className="flex items-center space-x-2 text-xs text-gray-500">
                            <Clock className="w-3 h-3" />
                            <span>{meal.time}</span>
                            <span>•</span>
                            <span>{meal.calories} cal</span>
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-xs text-gray-600 mb-2">{meal.description}</p>
                      
                      {/* Nutrients */}
                      <div className="flex space-x-3 text-xs">
                        <span className="text-red-600">P: {meal.nutrients.protein}g</span>
                        <span className="text-blue-600">C: {meal.nutrients.carbs}g</span>
                        <span className="text-yellow-600">F: {meal.nutrients.fats}g</span>
                      </div>
                    </div>

                    {/* Action Button */}
                    <Button
                      onClick={() => toggleMealCompletion(meal.id)}
                      variant={meal.completed ? "default" : "outline"}
                      size="sm"
                      className={`${
                        meal.completed 
                          ? 'bg-green-500 hover:bg-green-600 text-white' 
                          : 'border-primary-pink text-primary-pink hover:bg-primary-pink hover:text-white'
                      } transition-all duration-200`}
                      data-testid={`button-toggle-${meal.id}`}
                    >
                      {meal.completed ? "Done" : "Mark"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pregnancy Tips */}
          <Card className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl mt-6 border-pink-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-primary-pink text-lg flex items-center space-x-2">
                <Heart className="w-5 h-5" />
                <span>Pregnancy Nutrition Tips</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-primary-pink rounded-full mt-2 flex-shrink-0"></div>
                  <p>Include folate-rich foods like leafy greens and citrus fruits</p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-primary-pink rounded-full mt-2 flex-shrink-0"></div>
                  <p>Stay hydrated with 8-10 glasses of water daily</p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-primary-pink rounded-full mt-2 flex-shrink-0"></div>
                  <p>Choose lean proteins and calcium-rich dairy products</p>
                </div>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}