import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Send, Stethoscope, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";

interface DoctorMessage {
  id: string;
  message: string;
  senderType: "patient" | "doctor" | "bystander";
  isRead: boolean;
  createdAt: string;
}

export default function DoctorMessaging() {
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const typedUser = user as any;

  const { data: messages, isLoading } = useQuery<DoctorMessage[]>({
    queryKey: ["/api/messages"],
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (messageText: string) => {
      const response = await apiRequest("POST", "/api/messages", {
        message: messageText,
        senderType: typedUser?.userType || "patient"
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      setMessage("");
      scrollToBottom();
      toast({
        title: "Message Sent",
        description: "Your message has been sent to your healthcare provider.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Send Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (!message.trim()) return;
    sendMessageMutation.mutate(message.trim());
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getSenderBadge = (senderType: string, isCurrentUser: boolean) => {
    if (isCurrentUser) {
      return <Badge variant="secondary" className="bg-primary-pink text-white">You</Badge>;
    }
    
    switch (senderType) {
      case "doctor":
        return <Badge variant="default" className="bg-blue-500 text-white">Doctor</Badge>;
      case "bystander":
        return <Badge variant="outline" className="border-green-500 text-green-700">Partner</Badge>;
      default:
        return <Badge variant="secondary">Patient</Badge>;
    }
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
      <div className="min-h-screen bg-warm-white flex flex-col">
        
        {/* Header */}
        <div className="bg-primary-pink p-6 pb-4 flex-shrink-0">
          <div className="flex items-center">
            <Link to="/">
              <Button 
                variant="ghost" 
                size="icon"
                className="w-10 h-10 rounded-full bg-white/20 text-white hover:bg-white/30 mr-4"
                data-testid="button-back"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex items-center">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center mr-3">
                <Stethoscope className="text-white" size={20} />
              </div>
              <div>
                <h2 className="text-white font-semibold" data-testid="text-chat-title">Doctor Messages</h2>
                <p className="text-white/80 text-sm" data-testid="text-chat-subtitle">Secure Healthcare Communication</p>
              </div>
            </div>
          </div>
        </div>

        {/* Important Notice */}
        <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400 mx-6 mt-4 rounded-r-lg">
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 mr-2 flex-shrink-0" />
            <div>
              <p className="text-sm text-yellow-800 font-medium">Important Notice</p>
              <p className="text-xs text-yellow-700 mt-1">
                This is not for emergencies. Call your healthcare provider directly for urgent medical concerns.
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 pb-32">
          {messages && messages.length > 0 ? (
            messages.map((msg: DoctorMessage) => {
              const isCurrentUser = msg.senderType === (typedUser?.userType || "patient");
              return (
                <div key={msg.id}>
                  {isCurrentUser ? (
                    // User Message
                    <div className="flex justify-end">
                      <div className="max-w-[80%]">
                        <div className="bg-primary-pink rounded-2xl rounded-tr-md p-4">
                          <p className="text-sm text-white" data-testid={`message-user-${msg.id}`}>
                            {msg.message}
                          </p>
                        </div>
                        <div className="flex items-center justify-end mt-1 space-x-2">
                          {getSenderBadge(msg.senderType, isCurrentUser)}
                          <p className="text-xs text-gray-500">
                            {format(new Date(msg.createdAt), 'MMM d, h:mm a')}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Other Message
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mt-1 flex-shrink-0">
                        <Stethoscope className="text-white" size={16} />
                      </div>
                      <div className="flex-1">
                        <div className="bg-gray-100 rounded-2xl rounded-tl-md p-4">
                          <p className="text-sm" data-testid={`message-other-${msg.id}`}>
                            {msg.message}
                          </p>
                        </div>
                        <div className="flex items-center mt-1 space-x-2">
                          {getSenderBadge(msg.senderType, isCurrentUser)}
                          <p className="text-xs text-gray-500">
                            {format(new Date(msg.createdAt), 'MMM d, h:mm a')}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            /* Empty State */
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Stethoscope className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">No Messages Yet</h3>
                <p className="text-gray-500 px-4 mb-6">
                  Start a conversation with your healthcare provider. Ask questions about your pregnancy, symptoms, or concerns.
                </p>
                <Card className="mx-4 bg-blue-50 border-blue-200">
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-blue-900 mb-2">What you can ask:</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Questions about symptoms</li>
                      <li>• Medication concerns</li>
                      <li>• Appointment scheduling</li>
                      <li>• Test results clarification</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
          
          {/* Loading indicator */}
          {sendMessageMutation.isPending && (
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-primary-pink rounded-full flex items-center justify-center">
                <Stethoscope className="text-white" size={16} />
              </div>
              <div className="bg-gray-100 rounded-2xl rounded-tl-md p-4">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="fixed bottom-0 left-0 right-0 max-w-[425px] mx-auto bg-white border-t border-gray-200 p-4 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <Input
              type="text"
              placeholder="Type your message to your healthcare provider..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1 bg-gray-100 rounded-2xl border-none focus:ring-2 focus:ring-primary-pink"
              disabled={sendMessageMutation.isPending}
              data-testid="input-message"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!message.trim() || sendMessageMutation.isPending}
              className="w-12 h-12 bg-primary-pink rounded-full p-0 hover:bg-deep-pink"
              data-testid="button-send"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
