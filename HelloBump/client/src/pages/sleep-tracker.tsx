import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowLeft, Plus, Moon, TrendingUp, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";

interface SleepLog {
  id: string;
  date: string;
  bedtime: string;
  wakeTime: string;
  totalHours: number;
  quality: number;
  notes: string;
}

export default function SleepTracker() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newSleepLog, setNewSleepLog] = useState({
    date: new Date().toISOString().split('T')[0],
    bedtime: "22:00",
    wakeTime: "07:00",
    quality: 5,
    notes: "",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: sleepLogs, isLoading } = useQuery<SleepLog[]>({
    queryKey: ["/api/sleep"],
  });

  const addSleepLogMutation = useMutation({
    mutationFn: async (sleepData: any) => {
      // Calculate total hours
      const bedtime = new Date(`${sleepData.date}T${sleepData.bedtime}`);
      const wakeTime = new Date(`${sleepData.date}T${sleepData.wakeTime}`);
      
      // Handle overnight sleep
      if (wakeTime < bedtime) {
        wakeTime.setDate(wakeTime.getDate() + 1);
      }
      
      const totalHours = (wakeTime.getTime() - bedtime.getTime()) / (1000 * 60 * 60);
      
      const response = await apiRequest("POST", "/api/sleep", {
        ...sleepData,
        bedtime: bedtime.toISOString(),
        wakeTime: wakeTime.toISOString(),
        totalHours,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sleep"] });
      setIsAddDialogOpen(false);
      setNewSleepLog({
        date: new Date().toISOString().split('T')[0],
        bedtime: "22:00",
        wakeTime: "07:00",
        quality: 5,
        notes: "",
      });
      toast({
        title: "Sleep Log Added",
        description: "Your sleep data has been recorded successfully.",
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

  const handleAddSleepLog = () => {
    addSleepLogMutation.mutate(newSleepLog);
  };

  const getAverageSleep = () => {
    if (!sleepLogs || sleepLogs.length === 0) return 0;
    const total = sleepLogs.reduce((sum: number, log: SleepLog) => sum + log.totalHours, 0);
    return total / sleepLogs.length;
  };

  const getAverageQuality = () => {
    if (!sleepLogs || sleepLogs.length === 0) return 0;
    const total = sleepLogs.reduce((sum: number, log: SleepLog) => sum + log.quality, 0);
    return total / sleepLogs.length;
  };

  const getQualityColor = (quality: number) => {
    if (quality >= 8) return "text-green-600";
    if (quality >= 6) return "text-yellow-600";
    return "text-red-600";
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
            <h1 className="text-white text-xl font-semibold" data-testid="text-page-title">Sleep Tracker</h1>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  size="icon"
                  className="w-10 h-10 rounded-full bg-white/20 text-white hover:bg-white/30"
                  data-testid="button-add-sleep"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="mx-4">
                <DialogHeader>
                  <DialogTitle>Log Sleep</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={newSleepLog.date}
                      onChange={(e) => setNewSleepLog({...newSleepLog, date: e.target.value})}
                      data-testid="input-sleep-date"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="bedtime">Bedtime</Label>
                      <Input
                        id="bedtime"
                        type="time"
                        value={newSleepLog.bedtime}
                        onChange={(e) => setNewSleepLog({...newSleepLog, bedtime: e.target.value})}
                        data-testid="input-bedtime"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="wakeTime">Wake Time</Label>
                      <Input
                        id="wakeTime"
                        type="time"
                        value={newSleepLog.wakeTime}
                        onChange={(e) => setNewSleepLog({...newSleepLog, wakeTime: e.target.value})}
                        data-testid="input-wake-time"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="quality">Sleep Quality (1-10)</Label>
                    <div className="grid grid-cols-5 gap-2 mt-2">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rating) => (
                        <Button
                          key={rating}
                          variant={newSleepLog.quality === rating ? "default" : "outline"}
                          size="sm"
                          className={`${
                            newSleepLog.quality === rating 
                              ? "bg-primary-pink text-white" 
                              : ""
                          }`}
                          onClick={() => setNewSleepLog({...newSleepLog, quality: rating})}
                          data-testid={`button-quality-${rating}`}
                        >
                          {rating}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="notes">Notes (Optional)</Label>
                    <Textarea
                      id="notes"
                      value={newSleepLog.notes}
                      onChange={(e) => setNewSleepLog({...newSleepLog, notes: e.target.value})}
                      placeholder="How did you sleep? Any dreams or disturbances?"
                      data-testid="textarea-sleep-notes"
                    />
                  </div>

                  <Button 
                    onClick={handleAddSleepLog}
                    className="w-full bg-primary-pink text-white"
                    disabled={addSleepLogMutation.isPending}
                    data-testid="button-save-sleep"
                  >
                    {addSleepLogMutation.isPending ? "Saving..." : "Save Sleep Log"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Summary Stats */}
          <div className="bg-white/20 backdrop-blur rounded-2xl p-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-white/80 text-sm">Average Hours</p>
                <p className="text-white text-2xl font-bold" data-testid="text-avg-hours">
                  {getAverageSleep().toFixed(1)}h
                </p>
              </div>
              <div className="text-center">
                <p className="text-white/80 text-sm">Avg Quality</p>
                <p className="text-white text-2xl font-bold" data-testid="text-avg-quality">
                  {getAverageQuality().toFixed(1)}/10
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 -mt-4">
          {/* Recent Sleep */}
          <Card className="soft-shadow mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Moon className="mr-2 h-5 w-5 text-primary-pink" />
                Recent Sleep
              </CardTitle>
            </CardHeader>
            <CardContent>
              {sleepLogs && sleepLogs.length > 0 ? (
                <div className="space-y-3">
                  {sleepLogs.slice(0, 7).map((log: SleepLog) => (
                    <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-soft-pink rounded-full flex items-center justify-center">
                          <Moon className="text-primary-pink" size={20} />
                        </div>
                        <div>
                          <p className="font-medium text-sm" data-testid={`sleep-date-${log.id}`}>
                            {format(new Date(log.date), 'MMM d')}
                          </p>
                          <p className="text-gray-600 text-xs">
                            {log.totalHours.toFixed(1)}h sleep
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold text-sm ${getQualityColor(log.quality)}`} data-testid={`sleep-quality-${log.id}`}>
                          {log.quality}/10
                        </p>
                        <p className="text-gray-500 text-xs">Quality</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Moon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <p className="text-gray-600 mb-2">No sleep logs yet</p>
                  <p className="text-gray-400 text-sm">Start tracking your sleep patterns</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Sleep Tips */}
          <Card className="soft-shadow mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5 text-primary-pink" />
                Sleep Tips for Pregnancy
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-soft-pink rounded-full flex items-center justify-center mt-0.5">
                    <Clock className="text-primary-pink" size={16} />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Consistent Sleep Schedule</p>
                    <p className="text-gray-600 text-sm">Go to bed and wake up at the same time daily</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-soft-pink rounded-full flex items-center justify-center mt-0.5">
                    <i className="fas fa-pillow text-primary-pink text-xs"></i>
                  </div>
                  <div>
                    <p className="font-medium text-sm">Sleep Position</p>
                    <p className="text-gray-600 text-sm">Sleep on your left side for better circulation</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-soft-pink rounded-full flex items-center justify-center mt-0.5">
                    <i className="fas fa-moon text-primary-pink text-xs"></i>
                  </div>
                  <div>
                    <p className="font-medium text-sm">Evening Routine</p>
                    <p className="text-gray-600 text-sm">Create a relaxing bedtime routine</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* All Sleep Logs */}
          {sleepLogs && sleepLogs.length > 7 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">All Sleep Logs</h3>
              {sleepLogs.slice(7).map((log: SleepLog) => (
                <Card key={log.id} className="soft-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold" data-testid={`log-date-${log.id}`}>
                        {format(new Date(log.date), 'MMMM d, yyyy')}
                      </h4>
                      <span className={`font-semibold ${getQualityColor(log.quality)}`}>
                        {log.quality}/10
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                      <div>
                        <p>Bedtime: {format(new Date(log.bedtime), 'h:mm a')}</p>
                      </div>
                      <div>
                        <p>Wake: {format(new Date(log.wakeTime), 'h:mm a')}</p>
                      </div>
                      <div>
                        <p>Total: {log.totalHours.toFixed(1)} hours</p>
                      </div>
                    </div>

                    {log.notes && (
                      <p className="text-gray-600 text-sm italic">{log.notes}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
