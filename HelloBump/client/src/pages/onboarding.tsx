import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface OnboardingData {
  userType: "patient" | "bystander";
  pregnancyWeeks?: number;
  dueDate?: string;
  previousPregnancies?: number;
  medicalHistory?: string[];
  currentMedications?: string[];
  lifestyle?: {
    exerciseFrequency: string;
    sleepHours: number;
    dietPreferences: string[];
  };
  relationshipType?: string;
}

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({ userType: "patient" });

  const setupMutation = useMutation({
    mutationFn: async (userData: OnboardingData) => {
      // First set user type
      await apiRequest("POST", "/api/user/setup", { userType: userData.userType });
      
      // Then create profile based on user type
      if (userData.userType === "patient") {
        await apiRequest("POST", "/api/patient/profile", {
          pregnancyWeeks: userData.pregnancyWeeks,
          dueDate: userData.dueDate,
          previousPregnancies: userData.previousPregnancies,
          medicalHistory: userData.medicalHistory,
          currentMedications: userData.currentMedications,
          lifestyle: userData.lifestyle,
        });
      } else {
        await apiRequest("POST", "/api/bystander/profile", {
          relationshipType: userData.relationshipType,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Setup Complete!",
        description: "Welcome to HelloBump. Let's begin your journey.",
      });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Setup Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      setupMutation.mutate(data);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      setLocation("/");
    }
  };

  const updateData = (updates: Partial<OnboardingData>) => {
    setData(prev => ({ ...prev, ...updates }));
  };

  const progressPercentage = (currentStep / 4) * 100;

  return (
    <div className="mobile-container">
      <div className="min-h-screen bg-warm-white p-6 pt-16">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={prevStep}
              className="w-10 h-10 rounded-full bg-soft-pink text-primary-pink"
              data-testid="button-back"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-gray-500" data-testid="text-step">Step {currentStep} of 4</span>
          </div>
          
          <h2 className="text-2xl font-bold mb-2" data-testid="text-onboarding-title">
            {currentStep === 1 && "Choose Your Role"}
            {currentStep === 2 && "Tell Us About Yourself"}
            {currentStep === 3 && "Medical Information"}
            {currentStep === 4 && "Lifestyle & Preferences"}
          </h2>
          
          <p className="text-gray-600" data-testid="text-onboarding-subtitle">
            {currentStep === 1 && "Are you the expecting mother or a support partner?"}
            {currentStep === 2 && "This helps us personalize your experience"}
            {currentStep === 3 && "Your health information helps us provide better advice"}
            {currentStep === 4 && "Final step - let's customize your experience"}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <Progress value={progressPercentage} className="h-2" data-testid="progress-onboarding" />
        </div>

        {/* Step Content */}
        <Card className="soft-shadow mb-6">
          <CardContent className="p-6">
            {/* Step 1: User Type Selection */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold mb-4">I am...</h3>
                <div className="grid gap-3">
                  <Button
                    variant={data.userType === "patient" ? "default" : "outline"}
                    className={`p-4 h-auto justify-start ${
                      data.userType === "patient" 
                        ? "bg-primary-pink text-white" 
                        : "border-2 border-gray-200 hover:border-primary-pink"
                    }`}
                    onClick={() => updateData({ userType: "patient" })}
                    data-testid="button-patient-type"
                  >
                    <div className="text-left">
                      <div className="font-semibold">The Expecting Mother</div>
                      <div className="text-sm opacity-80">I'm pregnant and want personalized care</div>
                    </div>
                  </Button>
                  
                  <Button
                    variant={data.userType === "bystander" ? "default" : "outline"}
                    className={`p-4 h-auto justify-start ${
                      data.userType === "bystander" 
                        ? "bg-primary-pink text-white" 
                        : "border-2 border-gray-200 hover:border-primary-pink"
                    }`}
                    onClick={() => updateData({ userType: "bystander" })}
                    data-testid="button-bystander-type"
                  >
                    <div className="text-left">
                      <div className="font-semibold">Partner/Family Member</div>
                      <div className="text-sm opacity-80">I want to support someone who's pregnant</div>
                    </div>
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Basic Information */}
            {currentStep === 2 && data.userType === "patient" && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="pregnancyWeeks">How many weeks along are you?</Label>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {[
                      "8-12", "13-16", "17-20", "21-24", "25-28", "29-32", "33-36", "37-40", "40+"
                    ].map((range) => (
                      <Button
                        key={range}
                        variant={data.pregnancyWeeks === parseInt(range.split('-')[0]) ? "default" : "outline"}
                        size="sm"
                        className={`${
                          data.pregnancyWeeks === parseInt(range.split('-')[0]) 
                            ? "bg-primary-pink text-white" 
                            : ""
                        }`}
                        onClick={() => updateData({ pregnancyWeeks: parseInt(range.split('-')[0]) })}
                        data-testid={`button-weeks-${range}`}
                      >
                        {range}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="dueDate">Expected Due Date</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={data.dueDate || ""}
                    onChange={(e) => updateData({ dueDate: e.target.value })}
                    className="mt-2"
                    data-testid="input-due-date"
                  />
                </div>

                <div>
                  <Label htmlFor="previousPregnancies">Previous Pregnancies</Label>
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    {[0, 1, 2, 3].map((num) => (
                      <Button
                        key={num}
                        variant={data.previousPregnancies === num ? "default" : "outline"}
                        size="sm"
                        className={`${
                          data.previousPregnancies === num 
                            ? "bg-primary-pink text-white" 
                            : ""
                        }`}
                        onClick={() => updateData({ previousPregnancies: num })}
                        data-testid={`button-previous-${num}`}
                      >
                        {num === 3 ? "3+" : num.toString()}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && data.userType === "bystander" && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="relationshipType">Your relationship to the expecting mother</Label>
                  <div className="grid gap-2 mt-2">
                    {["Partner/Spouse", "Parent", "Sibling", "Friend", "Other"].map((type) => (
                      <Button
                        key={type}
                        variant={data.relationshipType === type ? "default" : "outline"}
                        className={`justify-start ${
                          data.relationshipType === type 
                            ? "bg-primary-pink text-white" 
                            : ""
                        }`}
                        onClick={() => updateData({ relationshipType: type })}
                        data-testid={`button-relationship-${type.toLowerCase()}`}
                      >
                        {type}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Medical Information */}
            {currentStep === 3 && data.userType === "patient" && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="medicalHistory">Any pre-existing conditions? (Optional)</Label>
                  <Textarea
                    id="medicalHistory"
                    placeholder="e.g., Diabetes, High blood pressure, etc."
                    value={data.medicalHistory?.join(", ") || ""}
                    onChange={(e) => updateData({ 
                      medicalHistory: e.target.value ? e.target.value.split(", ") : [] 
                    })}
                    className="mt-2"
                    data-testid="textarea-medical-history"
                  />
                </div>

                <div>
                  <Label htmlFor="currentMedications">Current medications or supplements? (Optional)</Label>
                  <Textarea
                    id="currentMedications"
                    placeholder="e.g., Prenatal vitamins, Iron supplements, etc."
                    value={data.currentMedications?.join(", ") || ""}
                    onChange={(e) => updateData({ 
                      currentMedications: e.target.value ? e.target.value.split(", ") : [] 
                    })}
                    className="mt-2"
                    data-testid="textarea-medications"
                  />
                </div>
              </div>
            )}

            {/* Step 4: Lifestyle */}
            {currentStep === 4 && data.userType === "patient" && (
              <div className="space-y-4">
                <div>
                  <Label>How often do you exercise?</Label>
                  <div className="grid gap-2 mt-2">
                    {["Daily", "3-4 times/week", "1-2 times/week", "Rarely", "Never"].map((freq) => (
                      <Button
                        key={freq}
                        variant={data.lifestyle?.exerciseFrequency === freq ? "default" : "outline"}
                        className={`justify-start ${
                          data.lifestyle?.exerciseFrequency === freq 
                            ? "bg-primary-pink text-white" 
                            : ""
                        }`}
                        onClick={() => updateData({ 
                          lifestyle: { 
                            ...data.lifestyle, 
                            exerciseFrequency: freq,
                            sleepHours: data.lifestyle?.sleepHours || 8,
                            dietPreferences: data.lifestyle?.dietPreferences || []
                          } 
                        })}
                        data-testid={`button-exercise-${freq.toLowerCase()}`}
                      >
                        {freq}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="sleepHours">Average hours of sleep per night</Label>
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    {[6, 7, 8, 9].map((hours) => (
                      <Button
                        key={hours}
                        variant={data.lifestyle?.sleepHours === hours ? "default" : "outline"}
                        size="sm"
                        className={`${
                          data.lifestyle?.sleepHours === hours 
                            ? "bg-primary-pink text-white" 
                            : ""
                        }`}
                        onClick={() => updateData({ 
                          lifestyle: { 
                            ...data.lifestyle, 
                            sleepHours: hours,
                            exerciseFrequency: data.lifestyle?.exerciseFrequency || "rarely",
                            dietPreferences: data.lifestyle?.dietPreferences || []
                          } 
                        })}
                        data-testid={`button-sleep-${hours}`}
                      >
                        {hours}h
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Next Button */}
        <Button 
          onClick={nextStep}
          className="w-full bg-primary-pink text-white py-4 rounded-2xl font-semibold text-lg"
          disabled={setupMutation.isPending}
          data-testid="button-continue"
        >
          {setupMutation.isPending ? (
            "Setting up..."
          ) : currentStep === 4 ? (
            "Complete Setup"
          ) : (
            <>
              Continue
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
