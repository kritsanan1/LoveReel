import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Send, Camera, Smile, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { Match, User, Message } from "@shared/schema";

interface MatchWithDetails extends Match {
  otherUser: User;
  lastMessage?: Message;
  unreadCount: number;
}

interface ChatInterfaceProps {
  match: MatchWithDetails;
  onClose: () => void;
}

export default function ChatInterface({ match, onClose }: ChatInterfaceProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [messageText, setMessageText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: messages, isLoading } = useQuery<Message[]>({
    queryKey: ["/api/matches", match.id, "messages"],
    retry: false,
    refetchInterval: 3000, // Poll for new messages every 3 seconds
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await apiRequest('POST', `/api/matches/${match.id}/messages`, {
        content,
        messageType: 'text',
      });
      return response.json();
    },
    onSuccess: () => {
      setMessageText("");
      queryClient.invalidateQueries({ queryKey: ["/api/matches", match.id, "messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || sendMessageMutation.isPending) return;
    
    sendMessageMutation.mutate(messageText.trim());
  };

  const formatMessageTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const isOnline = true; // In a real app, this would come from user status

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col">
      {/* Chat Header */}
      <header className="bg-gradient-primary text-white p-4 flex items-center space-x-3 shadow-lg">
        <Button
          onClick={onClose}
          variant="ghost"
          size="icon"
          className="text-white hover:bg-white/20 rounded-full"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        
        <Avatar className="h-10 w-10 border-2 border-white">
          <AvatarImage 
            src={match.otherUser.profileImageUrl || undefined} 
            alt={match.otherUser.firstName || 'User'} 
          />
          <AvatarFallback className="bg-white text-coral">
            {match.otherUser.firstName?.charAt(0) || 'U'}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1">
          <h3 className="font-semibold">
            {match.otherUser.firstName || 'User'}
            {match.otherUser.age && `, ${match.otherUser.age}`}
          </h3>
          <p className="text-sm opacity-80">
            {isOnline ? 'Active now' : 'Last seen recently'}
          </p>
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          className="text-white hover:bg-white/20 rounded-full"
        >
          <MoreVertical className="h-5 w-5" />
        </Button>
      </header>

      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-coral"></div>
          </div>
        ) : !messages || messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="bg-gradient-card rounded-full w-16 h-16 flex items-center justify-center mb-4">
              <Smile className="h-8 w-8 text-coral" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Start the conversation!</h3>
            <p className="text-gray-600 mb-4">
              Say hello to {match.otherUser.firstName || 'your match'}
            </p>
            <div className="bg-gray-100 rounded-lg p-3 max-w-xs">
              <p className="text-sm text-gray-700">
                "Hey! I saw we matched. How's your day going? 😊"
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 pb-4">
            {messages.map((message, index) => {
              const isOwnMessage = message.senderId === match.user1Id || message.senderId === match.user2Id;
              const showTimestamp = index === 0 || 
                (index > 0 && new Date(message.createdAt).getTime() - new Date(messages[index - 1].createdAt).getTime() > 300000); // 5 minutes
              
              return (
                <div key={message.id}>
                  {showTimestamp && (
                    <div className="text-center text-xs text-gray-500 mb-2">
                      {formatMessageTime(new Date(message.createdAt))}
                    </div>
                  )}
                  
                  <div className={cn(
                    "flex",
                    isOwnMessage ? "justify-end" : "justify-start"
                  )}>
                    <div
                      className={cn(
                        "max-w-xs lg:max-w-md px-4 py-2 rounded-2xl text-sm",
                        isOwnMessage
                          ? "bg-gradient-primary text-white rounded-br-lg"
                          : "bg-gray-200 text-gray-900 rounded-bl-lg"
                      )}
                    >
                      <p>{message.content}</p>
                      <div className={cn(
                        "text-xs mt-1 flex items-center justify-end",
                        isOwnMessage ? "text-white/80" : "text-gray-500"
                      )}>
                        <span className="mr-1">
                          {formatMessageTime(new Date(message.createdAt))}
                        </span>
                        {isOwnMessage && message.isRead && (
                          <span className="text-xs">✓✓</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </ScrollArea>

      {/* Message Input */}
      <div className="p-4 border-t bg-white">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-coral hover:bg-coral/10 rounded-full flex-shrink-0"
          >
            <Camera className="h-5 w-5" />
          </Button>
          
          <div className="flex-1 relative">
            <Input
              ref={inputRef}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Type a message..."
              className="pr-12 rounded-full border-gray-300 focus:border-coral focus:ring-coral"
              disabled={sendMessageMutation.isPending}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 rounded-full h-8 w-8"
            >
              <Smile className="h-4 w-4" />
            </Button>
          </div>
          
          <Button
            type="submit"
            disabled={!messageText.trim() || sendMessageMutation.isPending}
            className="bg-gradient-primary hover:opacity-90 text-white rounded-full w-10 h-10 p-0 flex-shrink-0"
          >
            {sendMessageMutation.isPending ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
