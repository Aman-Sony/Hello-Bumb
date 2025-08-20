import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Plus, Pill, Clock, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  instructions: string;
  startDate: string;
  endDate?: string;
  reminderTimes: string[];
  isActive: boolean;
}

export default function MedicationTracker() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newMedication, setNewMedication] = useState({
    name: "",
    dosage: "",
    frequency: "daily",
    instructions: "",
    startDate: new Date().toISOString().split('T')[0],
    reminderTimes: ["09:00"],
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: medications, isLoading } = useQuery<Medication[]>({
    queryKey: ["/api/medications"],
  });

  const addMedicationMutation = useMutation({
    mutationFn: async (medication: any) => {
      const response = await apiRequest("POST", "/api/medications", medication);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/medications"] });
      setIsAddDialogOpen(false);
      setNewMedication({
        name: "",
        dosage: "",
        frequency: "daily",
        instructions: "",
        startDate: new Date().toISOString().split('T')[0],
        reminderTimes: ["09:00"],
      });
      toast({
        title: "Medication Added",
        description: "Your medication has been added successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const logMedicationMutation = useMutation({
    mutationFn: async ({ medicationId, wasTaken }: { medicationId: string; wasTaken: boolean }) => {
      const response = await apiRequest("POST", `/api/medications/${medicationId}/log`, {
        takenAt: new Date().toISOString(),
        wasTaken,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Logged",
        description: "Medication log updated successfully.",
      });
    },
  });

  const handleAddMedication = () => {
    addMedicationMutation.mutate(newMedication);
  };

  const calculateAdherence = (medication: Medication) => {
    // Mock calculation - in real app would be based on actual logs
    return Math.floor(Math.random() * 30) + 70; // 70-100%
  };

  if (isLoading) {
    return (
      <div className="mobile-container">
        <div className="min-h-screen bg-warm-white flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-pink"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="mobile-container">
      <div className="min-h-screen bg-warm-white">
        
        {/* Header */}
        <div className="bg-primary-pink p-6 pb-8">
          <div className="flex items-center justify-between mb-6">
            <Link to="/">
              <Button 
                variant="ghost" 
                size="icon"
                className="w-10 h-10 rounded-full bg-white/20 text-white hover:bg-white/30"
                data-testid="button-back"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <h1 className="text-white text-xl font-semibold" data-testid="text-page-title">Medications</h1>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  size="icon"
                  className="w-10 h-10 rounded-full bg-white/20 text-white hover:bg-white/30"
                  data-testid="button-add-medication"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="mx-4">
                <DialogHeader>
                  <DialogTitle>Add New Medication</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="medicationName">Medication Name</Label>
                    <Input
                      id="medicationName"
                      value={newMedication.name}
                      onChange={(e) => setNewMedication({...newMedication, name: e.target.value})}
                      placeholder="e.g., Prenatal Vitamins"
                      data-testid="input-medication-name"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="dosage">Dosage</Label>
                    <Input
                      id="dosage"
                      value={newMedication.dosage}
                      onChange={(e) => setNewMedication({...newMedication, dosage: e.target.value})}
                      placeholder="e.g., 1 tablet"
                      data-testid="input-dosage"
                    />
                  </div>

                  <div>
                    <Label htmlFor="frequency">Frequency</Label>
                    <Select
                      value={newMedication.frequency}
                      onValueChange={(value) => setNewMedication({...newMedication, frequency: value})}
                    >
                      <SelectTrigger data-testid="select-frequency">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Once daily</SelectItem>
                        <SelectItem value="twice_daily">Twice daily</SelectItem>
                        <SelectItem value="three_times">Three times daily</SelectItem>
                        <SelectItem value="as_needed">As needed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="instructions">Instructions (Optional)</Label>
                    <Textarea
                      id="instructions"
                      value={newMedication.instructions}
                      onChange={(e) => setNewMedication({...newMedication, instructions: e.target.value})}
                      placeholder="e.g., Take with food"
                      data-testid="textarea-instructions"
                    />
                  </div>

                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={newMedication.startDate}
                      onChange={(e) => setNewMedication({...newMedication, startDate: e.target.value})}
                      data-testid="input-start-date"
                    />
                  </div>

                  <Button 
                    onClick={handleAddMedication}
                    className="w-full bg-primary-pink text-white"
                    disabled={addMedicationMutation.isPending || !newMedication.name}
                    data-testid="button-save-medication"
                  >
                    {addMedicationMutation.isPending ? "Adding..." : "Add Medication"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Summary Stats */}
          <div className="bg-white/20 backdrop-blur rounded-2xl p-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-white/80 text-sm">Active</p>
                <p className="text-white text-2xl font-bold" data-testid="text-active-count">
                  {medications?.length || 0}
                </p>
              </div>
              <div className="text-center">
                <p className="text-white/80 text-sm">Today's Doses</p>
                <p className="text-white text-2xl font-bold" data-testid="text-doses-today">
                  {medications?.reduce((acc: number, med: Medication) => 
                    acc + (med.frequency === 'twice_daily' ? 2 : 
                           med.frequency === 'three_times' ? 3 : 1), 0) || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 -mt-4">
          {/* Today's Schedule */}
          <Card className="soft-shadow mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="mr-2 h-5 w-5 text-primary-pink" />
                Today's Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              {medications && medications.length > 0 ? (
                <div className="space-y-3">
                  {medications.map((medication: Medication) => (
                    <div key={medication.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-soft-pink rounded-full flex items-center justify-center">
                          <Pill className="text-primary-pink" size={20} />
                        </div>
                        <div>
                          <p className="font-medium text-sm" data-testid={`medication-name-${medication.id}`}>
                            {medication.name}
                          </p>
                          <p className="text-gray-600 text-xs">
                            {medication.dosage} • {medication.reminderTimes?.[0] || '9:00 AM'}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-primary-pink border-primary-pink hover:bg-primary-pink hover:text-white"
                        onClick={() => logMedicationMutation.mutate({ medicationId: medication.id, wasTaken: true })}
                        data-testid={`button-taken-${medication.id}`}
                      >
                        <CheckCircle size={16} className="mr-1" />
                        Taken
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Pill className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <p className="text-gray-600 mb-2">No medications added yet</p>
                  <p className="text-gray-400 text-sm">Add your first medication to get started</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Medication List */}
          {medications && medications.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">All Medications</h3>
              {medications.map((medication: Medication) => {
                const adherence = calculateAdherence(medication);
                return (
                  <Card key={medication.id} className="soft-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-soft-pink rounded-2xl flex items-center justify-center">
                            <Pill className="text-primary-pink" size={24} />
                          </div>
                          <div>
                            <h4 className="font-semibold" data-testid={`card-medication-${medication.id}`}>
                              {medication.name}
                            </h4>
                            <p className="text-gray-600 text-sm">{medication.dosage}</p>
                            <p className="text-gray-500 text-xs capitalize">
                              {medication.frequency.replace('_', ' ')}
                            </p>
                          </div>
                        </div>
                      </div>

                      {medication.instructions && (
                        <p className="text-gray-600 text-sm mb-4">{medication.instructions}</p>
                      )}

                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Adherence</span>
                          <span className="text-sm text-gray-600">{adherence}%</span>
                        </div>
                        <Progress 
                          value={adherence} 
                          className="h-2" 
                          data-testid={`progress-adherence-${medication.id}`}
                        />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
