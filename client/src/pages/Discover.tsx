import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import SwipeCard from "@/components/SwipeCard";
import { Settings, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { User } from "@shared/schema";

export default function Discover() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentIndex, setCurrentIndex] = useState(0);

  const [discoveryMode, setDiscoveryMode] = useState<'smart' | 'nearby' | 'trending'>('smart');
  
  const { data: discoveryUsers, isLoading: usersLoading, error } = useQuery<User[]>({
    queryKey: ["/api/discovery", discoveryMode],
    queryFn: async () => {
      const response = await fetch(`/api/discovery?mode=${discoveryMode}&limit=10`);
      if (!response.ok) throw new Error('Failed to fetch users');
      return response.json();
    },
    retry: false,
  });

  const swipeMutation = useMutation({
    mutationFn: async ({ swipedId, direction }: { swipedId: string; direction: 'left' | 'right' | 'super' }) => {
      const response = await apiRequest('POST', '/api/swipe', {
        swipedId,
        direction,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.isMatch) {
        toast({
          title: "It's a Match! 🎉",
          description: "You both liked each other!",
        });
      }
      // Move to next user
      setCurrentIndex(prev => prev + 1);
      
      // Refetch discovery users when we're running low
      if (discoveryUsers && currentIndex >= discoveryUsers.length - 2) {
        queryClient.invalidateQueries({ queryKey: ["/api/discovery", discoveryMode] });
      }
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
        description: "Failed to record swipe. Please try again.",
        variant: "destructive",
      });
    },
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
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white p-6">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">Connection Error</h2>
          <p className="text-gray-300 mb-4">Unable to load profiles</p>
          <Button 
            onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/discovery"] })}
            className="bg-coral hover:bg-coral/90"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (usersLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-coral mx-auto mb-4"></div>
          <p>Finding your matches...</p>
        </div>
      </div>
    );
  }

  const currentUser = discoveryUsers && discoveryUsers[currentIndex];

  if (!discoveryUsers || discoveryUsers.length === 0 || !currentUser) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">No More Profiles</h2>
          <p className="text-gray-300 mb-6">
            You've seen all available profiles in your area. Check back later for new matches!
          </p>
          <Button 
            onClick={() => {
              setCurrentIndex(0);
              queryClient.invalidateQueries({ queryKey: ["/api/discovery", discoveryMode] });
            }}
            className="bg-gradient-primary hover:opacity-90 text-white"
          >
            Refresh
          </Button>
        </div>
      </div>
    );
  }

  const handleSwipe = (direction: 'left' | 'right' | 'super') => {
    swipeMutation.mutate({
      swipedId: currentUser.id,
      direction,
    });
  };

  return (
    <div className="relative h-screen bg-black overflow-hidden pb-20">
      {/* Top Controls */}
      <div className="absolute top-6 left-6 right-6 flex justify-between items-center text-white z-10">
        <Button
          variant="ghost"
          size="icon"
          className="w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full"
        >
          <Settings className="h-5 w-5" />
        </Button>
        
        <div className="text-center">
          <p className="text-sm opacity-80">Discover</p>
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          className="w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full"
        >
          <MapPin className="h-5 w-5" />
        </Button>
      </div>

      {/* Swipe Card */}
      <SwipeCard
        user={currentUser}
        onSwipe={handleSwipe}
        isLoading={swipeMutation.isPending}
      />

      {/* Progress Indicator */}
      <div className="absolute bottom-24 left-6 right-6 z-10">
        <div className="bg-black/30 rounded-full px-4 py-2 text-white text-center">
          <span className="text-sm">
            {currentIndex + 1} of {discoveryUsers.length}
          </span>
        </div>
      </div>
    </div>
  );
}
