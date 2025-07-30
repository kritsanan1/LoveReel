import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { MessageCircle, Heart, CheckCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import ChatInterface from "@/components/ChatInterface";
import type { Match, User, Message } from "@shared/schema";

interface MatchWithDetails extends Match {
  otherUser: User;
  lastMessage?: Message;
  unreadCount: number;
}

export default function Chat() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [selectedMatch, setSelectedMatch] = useState<MatchWithDetails | null>(null);

  const { data: matches, isLoading: matchesLoading } = useQuery<MatchWithDetails[]>({
    queryKey: ["/api/matches"],
    retry: false,
  });

  useEffect(() => {
    if (!isLoading && !user) {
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
  }, [user, isLoading, toast]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center pb-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-coral"></div>
      </div>
    );
  }

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      });
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return `${days} days ago`;
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-white border-b p-4 sticky top-0 z-40">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-bold text-dark-grey">Messages</h1>
          <p className="text-gray-600">Chat with your matches</p>
        </div>
      </div>

      <main className="max-w-md mx-auto">
        {matchesLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-coral mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your matches...</p>
          </div>
        ) : !matches || matches.length === 0 ? (
          <div className="p-8 text-center">
            <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="font-semibold text-lg mb-2">No matches yet</h3>
            <p className="text-gray-600 mb-4">
              Start swiping to find your perfect match and begin chatting!
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {matches.map((match) => (
              <Card
                key={match.id}
                className="border-0 rounded-none cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setSelectedMatch(match)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <img 
                        src={match.otherUser.profileImageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=80"} 
                        alt={`${match.otherUser.firstName || 'User'}'s profile`}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                      {match.unreadCount > 0 && (
                        <div className="absolute -top-1 -right-1 bg-coral text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                          {match.unreadCount}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-semibold text-dark-grey truncate">
                          {match.otherUser.firstName || 'User'}
                          {match.otherUser.age && `, ${match.otherUser.age}`}
                        </h3>
                        {match.lastMessage && (
                          <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                            {formatTimestamp(new Date(match.lastMessage.createdAt))}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <p className="text-gray-600 text-sm truncate">
                          {match.lastMessage?.content || "Start your conversation..."}
                        </p>
                        
                        <div className="flex items-center space-x-2 flex-shrink-0 ml-2">
                          {match.lastMessage?.isRead && (
                            <CheckCheck className="h-4 w-4 text-turquoise" />
                          )}
                          <Heart className="h-4 w-4 text-coral" />
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Chat Interface Modal */}
      {selectedMatch && (
        <ChatInterface
          match={selectedMatch}
          onClose={() => setSelectedMatch(null)}
        />
      )}
    </div>
  );
}
