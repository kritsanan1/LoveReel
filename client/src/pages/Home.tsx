import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Heart, Video, Bell, Play, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocation } from "wouter";

interface UserStats {
  matchCount: number;
  videoViews: number;
  superLikes: number;
  unreadMessages: number;
}

interface RecentActivity {
  id: string;
  type: 'like' | 'match' | 'message';
  userName: string;
  userImage: string;
  timestamp: string;
  content: string;
}

export default function Home() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const { data: stats, isLoading: statsLoading } = useQuery<UserStats>({
    queryKey: ["/api/stats"],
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
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-coral"></div>
      </div>
    );
  }

  const displayName = user.firstName ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ''}` : 'User';

  return (
    <div className="pb-20">
      {/* Header */}
      <header className="bg-gradient-primary text-white p-4 shadow-lg sticky top-0 z-50">
        <div className="flex justify-between items-center max-w-md mx-auto">
          <div className="flex items-center space-x-2">
            <Heart className="h-6 w-6" />
            <h1 className="text-xl font-bold">LoveMatch Thailand</h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm">
              <span className="font-medium">Active Matches: {stats?.matchCount || 0}+</span>
            </div>
            <button className="relative">
              <Bell className="h-5 w-5" />
              {stats && stats.unreadMessages > 0 && (
                <span className="absolute -top-1 -right-1 bg-coral text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {stats.unreadMessages}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="p-6 max-w-md mx-auto">
        {/* Welcome Section */}
        <section className="text-center mb-8">
          <h2 className="text-2xl font-bold mb-2">Welcome back, {displayName}!</h2>
          <p className="text-gray-600">Ready to find your perfect match?</p>
        </section>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <Button
            onClick={() => navigate("/discover")}
            className="bg-gradient-primary hover:opacity-90 text-white rounded-2xl p-6 h-auto flex flex-col items-center shadow-lg"
          >
            <Heart className="h-8 w-8 mb-2" />
            <p className="font-semibold">Quick Match</p>
            <p className="text-sm opacity-90">Start swiping</p>
          </Button>
          
          <Button
            onClick={() => navigate("/videos")}
            variant="outline"
            className="border-2 border-coral text-coral hover:bg-coral hover:text-white rounded-2xl p-6 h-auto flex flex-col items-center shadow-lg"
          >
            <Video className="h-8 w-8 mb-2" />
            <p className="font-semibold">Record Video</p>
            <p className="text-sm opacity-90">Show yourself</p>
          </Button>
        </div>

        {/* Social Media Sync */}
        <Card className="bg-gradient-card border-0 shadow-lg mb-6">
          <CardContent className="p-6">
            <h3 className="font-bold text-lg mb-4">Connect Your Social Media</h3>
            <div className="space-y-3">
              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-4 flex items-center justify-center space-x-3">
                <div className="w-5 h-5 bg-white rounded flex items-center justify-center">
                  <span className="text-blue-600 font-bold text-xs">f</span>
                </div>
                <span className="font-medium">Sync with Facebook</span>
              </Button>
              
              <Button className="w-full bg-black hover:bg-gray-800 text-white rounded-xl py-4 flex items-center justify-center space-x-3">
                <div className="w-5 h-5 bg-white rounded flex items-center justify-center">
                  <span className="text-black font-bold text-xs">T</span>
                </div>
                <span className="font-medium">Import from TikTok</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        {stats && (
          <Card className="border-0 shadow-lg mb-6">
            <CardContent className="p-6">
              <h3 className="font-bold text-lg mb-4">Your Activity</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-coral">{stats.matchCount}</div>
                  <div className="text-sm text-gray-600">Matches</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-turquoise">{stats.videoViews}</div>
                  <div className="text-sm text-gray-600">Video Views</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-500">{stats.superLikes}</div>
                  <div className="text-sm text-gray-600">Super Likes</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Getting Started Tips */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <h3 className="font-bold text-lg mb-4">Complete Your Profile</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${user.profileImageUrl ? 'bg-green-100' : 'bg-gray-100'}`}>
                  {user.profileImageUrl ? (
                    <span className="text-green-600 text-sm">✓</span>
                  ) : (
                    <span className="text-gray-400 text-sm">1</span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">Add profile photo</p>
                  <p className="text-sm text-gray-500">Get 10x more matches</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${user.bio ? 'bg-green-100' : 'bg-gray-100'}`}>
                  {user.bio ? (
                    <span className="text-green-600 text-sm">✓</span>
                  ) : (
                    <span className="text-gray-400 text-sm">2</span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">Write your bio</p>
                  <p className="text-sm text-gray-500">Tell others about yourself</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                  <span className="text-gray-400 text-sm">3</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium">Record your first video</p>
                  <p className="text-sm text-gray-500">Show your personality</p>
                </div>
              </div>
            </div>
            
            <Button 
              onClick={() => navigate("/profile")}
              className="w-full bg-gradient-primary hover:opacity-90 text-white rounded-xl py-3 font-medium mt-4"
            >
              Complete Profile
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
