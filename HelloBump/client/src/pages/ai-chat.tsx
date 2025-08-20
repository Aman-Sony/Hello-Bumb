import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Send, Bot } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ChatMessage {
  id: string;
  message: string;
  response?: string;
  timestamp: Date;
  isUser: boolean;
  category?: string;
  urgency?: string;
  shouldConsultDoctor?: boolean;
}

export default function AiChat() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      message: "",
      response: "Hi! I'm SuperMom, your AI pregnancy assistant. How are you feeling today? I'm here to help with any questions about your pregnancy journey.",
      timestamp: new Date(),
      isUser: false,
    }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Load previous conversations
  const { data: conversations } = useQuery<any[]>({
    queryKey: ["/api/ai/conversations"],
  });

  // Load conversations into messages state
  useEffect(() => {
    if (conversations && conversations.length > 0) {
      const formattedMessages: ChatMessage[] = [
        {
          id: "welcome",
          message: "",
          response: "Hi! I'm SuperMom, your AI pregnancy assistant. How are you feeling today? I'm here to help with any questions about your pregnancy journey.",
          timestamp: new Date(),
          isUser: false,
        }
      ];
      
      conversations.forEach((conv: any) => {
        formattedMessages.push({
          id: conv.id + "_user",
          message: conv.message,
          timestamp: new Date(conv.createdAt),
          isUser: true,
        });
        
        formattedMessages.push({
          id: conv.id + "_ai",
          message: "",
          response: conv.response,
          timestamp: new Date(conv.createdAt),
          isUser: false,
        });
      });
      
      setMessages(formattedMessages);
    }
  }, [conversations]);

  const chatMutation = useMutation({
    mutationFn: async (userMessage: string) => {
      const response = await apiRequest("POST", "/api/ai/chat", { message: userMessage });
      return response.json();
    },
    onSuccess: (data) => {
      const aiMessage: ChatMessage = {
        id: Date.now().toString() + "_ai",
        message: "",
        response: data.response,
        timestamp: new Date(),
        isUser: false,
        category: data.category,
        urgency: data.urgency,
        shouldConsultDoctor: data.shouldConsultDoctor,
      };
      
      setMessages(prev => [...prev, aiMessage]);
      
      if (data.shouldConsultDoctor) {
        toast({
          title: "Medical Consultation Recommended",
          description: "SuperMom recommends consulting with your healthcare provider about this topic.",
          variant: "default",
        });
      }
      
      scrollToBottom();
    },
    onError: (error: Error) => {
      toast({
        title: "Chat Error",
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

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      message: message.trim(),
      timestamp: new Date(),
      isUser: true,
    };

    setMessages(prev => [...prev, userMessage]);
    chatMutation.mutate(message.trim());
    setMessage("");
  };

  const handleQuickQuestion = (question: string) => {
    setMessage(question);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="mobile-container">
      <div className="min-h-screen bg-warm-white flex flex-col">
        
        {/* Chat Header */}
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
                <Bot className="text-white" size={20} />
              </div>
              <div>
                <h2 className="text-white font-semibold" data-testid="text-chat-title">SuperMom</h2>
                <p className="text-white/80 text-sm" data-testid="text-chat-subtitle">Your AI Assistant</p>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 pb-32">
          {messages.map((msg) => (
            <div key={msg.id}>
              {msg.isUser ? (
                // User Message
                <div className="flex justify-end">
                  <div className="chat-bubble bg-primary-pink rounded-2xl rounded-tr-md p-4 max-w-[80%]">
                    <p className="text-sm text-white" data-testid={`message-user-${msg.id}`}>{msg.message}</p>
                  </div>
                </div>
              ) : (
                // AI Message
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-primary-pink rounded-full flex items-center justify-center mt-1 flex-shrink-0">
                    <Bot className="text-white" size={16} />
                  </div>
                  <div className="chat-bubble bg-gray-100 rounded-2xl rounded-tl-md p-4 flex-1">
                    <p className="text-sm" data-testid={`message-ai-${msg.id}`}>{msg.response}</p>
                    {msg.shouldConsultDoctor && (
                      <div className="mt-3 p-2 bg-yellow-50 border-l-4 border-yellow-400 rounded">
                        <p className="text-xs text-yellow-800">
                          💡 Consider consulting with your healthcare provider about this topic.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
          
          {/* Loading indicator */}
          {chatMutation.isPending && (
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-primary-pink rounded-full flex items-center justify-center">
                <Bot className="text-white" size={16} />
              </div>
              <div className="chat-bubble bg-gray-100 rounded-2xl rounded-tl-md p-4">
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

        {/* Quick Suggestion Buttons */}
        <div className="px-6 pb-4 flex-shrink-0">
          <div className="flex flex-wrap gap-2 mb-4">
            <Button
              variant="outline"
              size="sm"
              className="bg-soft-pink text-primary-pink border-primary-pink/20 hover:bg-primary-pink hover:text-white"
              onClick={() => handleQuickQuestion("What should I eat today?")}
              data-testid="button-quick-eat"
            >
              What should I eat today?
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="bg-soft-pink text-primary-pink border-primary-pink/20 hover:bg-primary-pink hover:text-white"
              onClick={() => handleQuickQuestion("What exercises are safe for me?")}
              data-testid="button-quick-exercise"
            >
              Safe exercises?
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="bg-soft-pink text-primary-pink border-primary-pink/20 hover:bg-primary-pink hover:text-white"
              onClick={() => handleQuickQuestion("How can I sleep better?")}
              data-testid="button-quick-sleep"
            >
              Sleep tips
            </Button>
          </div>
        </div>

        {/* Chat Input */}
        <div className="fixed bottom-0 left-0 right-0 max-w-[425px] mx-auto bg-white border-t border-gray-200 p-4 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <Input
              type="text"
              placeholder="Ask SuperMom anything..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1 bg-gray-100 rounded-2xl border-none focus:ring-2 focus:ring-primary-pink"
              disabled={chatMutation.isPending}
              data-testid="input-chat-message"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!message.trim() || chatMutation.isPending}
              className="w-12 h-12 bg-primary-pink rounded-full p-0 hover:bg-deep-pink"
              data-testid="button-send-message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
