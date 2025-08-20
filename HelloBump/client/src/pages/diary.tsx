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
import { ArrowLeft, Plus, BookOpen, Heart, Smile, Meh, Frown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";

interface DiaryEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  mood: string;
  symptoms: string[];
}

const moodOptions = [
  { value: "happy", label: "Happy", icon: Smile, color: "text-green-500" },
  { value: "excited", label: "Excited", icon: Heart, color: "text-pink-500" },
  { value: "content", label: "Content", icon: Smile, color: "text-blue-500" },
  { value: "anxious", label: "Anxious", icon: Meh, color: "text-yellow-500" },
  { value: "tired", label: "Tired", icon: Meh, color: "text-gray-500" },
  { value: "uncomfortable", label: "Uncomfortable", icon: Frown, color: "text-orange-500" },
  { value: "worried", label: "Worried", icon: Frown, color: "text-red-500" },
];

export default function Diary() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newEntry, setNewEntry] = useState({
    date: new Date().toISOString().split('T')[0],
    title: "",
    content: "",
    mood: "",
    symptoms: [] as string[],
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: diaryEntries, isLoading } = useQuery<DiaryEntry[]>({
    queryKey: ["/api/diary"],
  });

  const addEntryMutation = useMutation({
    mutationFn: async (entryData: any) => {
      const response = await apiRequest("POST", "/api/diary", entryData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/diary"] });
      setIsAddDialogOpen(false);
      setNewEntry({
        date: new Date().toISOString().split('T')[0],
        title: "",
        content: "",
        mood: "",
        symptoms: [],
      });
      toast({
        title: "Diary Entry Added",
        description: "Your thoughts have been saved successfully.",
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

  const handleAddEntry = () => {
    if (!newEntry.title.trim() || !newEntry.content.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in both title and content.",
        variant: "destructive",
      });
      return;
    }
    addEntryMutation.mutate(newEntry);
  };

  const getMoodIcon = (mood: string) => {
    const moodOption = moodOptions.find(m => m.value === mood);
    if (!moodOption) return <BookOpen size={16} />;
    const IconComponent = moodOption.icon;
    return <IconComponent size={16} className={moodOption.color} />;
  };

  const getMoodColor = (mood: string) => {
    const moodOption = moodOptions.find(m => m.value === mood);
    return moodOption?.color || "text-gray-500";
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
            <h1 className="text-white text-xl font-semibold" data-testid="text-page-title">Personal Diary</h1>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  size="icon"
                  className="w-10 h-10 rounded-full bg-white/20 text-white hover:bg-white/30"
                  data-testid="button-add-entry"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="mx-4 max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>New Diary Entry</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="entryDate">Date</Label>
                    <Input
                      id="entryDate"
                      type="date"
                      value={newEntry.date}
                      onChange={(e) => setNewEntry({...newEntry, date: e.target.value})}
                      data-testid="input-entry-date"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="entryTitle">Title</Label>
                    <Input
                      id="entryTitle"
                      value={newEntry.title}
                      onChange={(e) => setNewEntry({...newEntry, title: e.target.value})}
                      placeholder="How are you feeling today?"
                      data-testid="input-entry-title"
                    />
                  </div>

                  <div>
                    <Label htmlFor="entryMood">Mood</Label>
                    <Select
                      value={newEntry.mood}
                      onValueChange={(value) => setNewEntry({...newEntry, mood: value})}
                    >
                      <SelectTrigger data-testid="select-mood">
                        <SelectValue placeholder="How do you feel?" />
                      </SelectTrigger>
                      <SelectContent>
                        {moodOptions.map((mood) => {
                          const IconComponent = mood.icon;
                          return (
                            <SelectItem key={mood.value} value={mood.value}>
                              <div className="flex items-center space-x-2">
                                <IconComponent size={16} className={mood.color} />
                                <span>{mood.label}</span>
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="entryContent">Your Thoughts</Label>
                    <Textarea
                      id="entryContent"
                      value={newEntry.content}
                      onChange={(e) => setNewEntry({...newEntry, content: e.target.value})}
                      placeholder="Write about your day, feelings, or any thoughts you want to remember..."
                      rows={6}
                      data-testid="textarea-entry-content"
                    />
                  </div>

                  <div>
                    <Label htmlFor="symptoms">Any symptoms? (Optional)</Label>
                    <Textarea
                      id="symptoms"
                      value={newEntry.symptoms.join(", ")}
                      onChange={(e) => setNewEntry({
                        ...newEntry, 
                        symptoms: e.target.value ? e.target.value.split(", ").map(s => s.trim()) : []
                      })}
                      placeholder="e.g., Nausea, Back pain, Fatigue"
                      rows={2}
                      data-testid="textarea-symptoms"
                    />
                  </div>

                  <Button 
                    onClick={handleAddEntry}
                    className="w-full bg-primary-pink text-white"
                    disabled={addEntryMutation.isPending}
                    data-testid="button-save-entry"
                  >
                    {addEntryMutation.isPending ? "Saving..." : "Save Entry"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Summary Stats */}
          <div className="bg-white/20 backdrop-blur rounded-2xl p-4">
            <div className="text-center">
              <p className="text-white/80 text-sm">Total Entries</p>
              <p className="text-white text-2xl font-bold" data-testid="text-entry-count">
                {diaryEntries?.length || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 -mt-4">
          {/* Diary Entries */}
          {diaryEntries && diaryEntries.length > 0 ? (
            <div className="space-y-4">
              {diaryEntries.map((entry: DiaryEntry) => (
                <Card key={entry.id} className="soft-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold text-lg" data-testid={`entry-title-${entry.id}`}>
                            {entry.title}
                          </h3>
                          {entry.mood && getMoodIcon(entry.mood)}
                        </div>
                        <p className="text-sm text-gray-500" data-testid={`entry-date-${entry.id}`}>
                          {format(new Date(entry.date), 'MMMM d, yyyy')}
                        </p>
                      </div>
                      {entry.mood && (
                        <span className={`text-sm capitalize ${getMoodColor(entry.mood)}`}>
                          {entry.mood}
                        </span>
                      )}
                    </div>

                    <p className="text-gray-700 text-sm leading-relaxed mb-4" data-testid={`entry-content-${entry.id}`}>
                      {entry.content}
                    </p>

                    {entry.symptoms && entry.symptoms.length > 0 && (
                      <div className="border-t border-gray-100 pt-3">
                        <p className="text-xs text-gray-500 mb-2">Symptoms noted:</p>
                        <div className="flex flex-wrap gap-1">
                          {entry.symptoms.map((symptom, index) => (
                            <span 
                              key={index}
                              className="inline-block bg-soft-pink text-primary-pink text-xs px-2 py-1 rounded-full"
                              data-testid={`symptom-${entry.id}-${index}`}
                            >
                              {symptom}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <BookOpen className="mx-auto h-16 w-16 text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">Your Pregnancy Journal</h3>
              <p className="text-gray-500 mb-6 px-4">
                Start documenting your journey. Write about your feelings, experiences, and precious moments.
              </p>
              <Button 
                onClick={() => setIsAddDialogOpen(true)}
                className="bg-primary-pink text-white"
                data-testid="button-first-entry"
              >
                <Plus className="mr-2 h-4 w-4" />
                Write Your First Entry
              </Button>
            </div>
          )}

          {/* Diary Tips */}
          <Card className="soft-shadow mt-6">
            <CardHeader>
              <CardTitle className="text-lg">✨ Diary Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-gray-600">
                <p>• Write regularly to track your emotional journey</p>
                <p>• Note physical symptoms and how you're feeling</p>
                <p>• Record special moments and milestones</p>
                <p>• Don't worry about perfect writing - just be honest</p>
                <p>• These entries will be precious memories later</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
