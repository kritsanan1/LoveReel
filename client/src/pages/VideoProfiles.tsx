import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Plus, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import VideoUpload from "@/components/VideoUpload";
import type { Video } from "@shared/schema";

export default function VideoProfiles() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [showUpload, setShowUpload] = useState(false);

  const { data: userVideos, isLoading: videosLoading } = useQuery<Video[]>({
    queryKey: ["/api/videos/user", user?.id],
    enabled: !!user?.id,
    retry: false,
  });

  // Sample featured videos (in a real app, this would come from API)
  const featuredVideos = [
    {
      id: "1",
      username: "Alex, 26",
      views: "1.2k",
      thumbnail: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=533"
    },
    {
      id: "2", 
      username: "Maya, 22",
      views: "856",
      thumbnail: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=533"
    },
    {
      id: "3",
      username: "Ryan, 28", 
      views: "2.1k",
      thumbnail: "https://images.unsplash.com/photo-1556656793-08538906a9f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=533"
    },
    {
      id: "4",
      username: "Lily, 25",
      views: "967", 
      thumbnail: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=533"
    }
  ];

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

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-white border-b p-4 sticky top-0 z-40">
        <div className="flex justify-between items-center max-w-md mx-auto">
          <h1 className="text-2xl font-bold text-dark-grey">Video Profiles</h1>
          <Button
            onClick={() => setShowUpload(true)}
            className="bg-gradient-primary hover:opacity-90 text-white rounded-full w-12 h-12 p-0 shadow-lg"
          >
            <Plus className="h-6 w-6" />
          </Button>
        </div>
      </div>

      <main className="p-4 max-w-md mx-auto">
        {/* Video Upload Section */}
        <Card className="bg-gradient-card border-0 shadow-lg mb-6">
          <CardContent className="p-6 text-center">
            <div className="bg-coral/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <Plus className="h-8 w-8 text-coral" />
            </div>
            <h3 className="font-bold text-lg mb-2">Create Your Video Profile</h3>
            <p className="text-gray-600 mb-4">Show your personality in 10-30 seconds</p>
            <Button 
              onClick={() => setShowUpload(true)}
              className="bg-gradient-primary hover:opacity-90 text-white rounded-xl px-6 py-3 font-medium shadow-lg"
            >
              Record Video
            </Button>
          </CardContent>
        </Card>

        {/* My Videos */}
        {userVideos && userVideos.length > 0 && (
          <div className="mb-8">
            <h3 className="font-bold text-lg mb-4">My Videos</h3>
            <div className="grid grid-cols-2 gap-4">
              {userVideos.map((video) => (
                <div key={video.id} className="relative aspect-[9/16] rounded-2xl overflow-hidden shadow-lg bg-gray-100">
                  <video
                    src={video.url}
                    poster={video.thumbnail}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                    <Play className="h-8 w-8 text-white" />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 text-white bg-gradient-to-t from-black/60 to-transparent">
                    <p className="text-sm font-medium">{video.views} views</p>
                    <p className="text-xs opacity-80">{video.duration}s</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Featured Videos */}
        <div>
          <h3 className="font-bold text-lg mb-4">Featured Profiles</h3>
          <div className="grid grid-cols-2 gap-4">
            {featuredVideos.map((video) => (
              <div key={video.id} className="relative aspect-[9/16] rounded-2xl overflow-hidden shadow-lg">
                <img 
                  src={video.thumbnail} 
                  alt="Video profile thumbnail" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                  <Play className="h-8 w-8 text-white" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-3 text-white bg-gradient-to-t from-black/60 to-transparent">
                  <p className="font-medium text-sm">{video.username}</p>
                  <p className="text-xs opacity-80">{video.views} views</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Empty State */}
        {(!userVideos || userVideos.length === 0) && (
          <Card className="border-2 border-dashed border-gray-300 mt-6">
            <CardContent className="p-8 text-center">
              <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Plus className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2">No videos yet</h3>
              <p className="text-gray-600 mb-4">
                Create your first video profile to start getting more matches
              </p>
              <Button 
                onClick={() => setShowUpload(true)}
                className="bg-gradient-primary hover:opacity-90 text-white"
              >
                Upload Your First Video
              </Button>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Video Upload Modal */}
      <VideoUpload 
        isOpen={showUpload}
        onClose={() => setShowUpload(false)}
        onSuccess={() => {
          setShowUpload(false);
          toast({
            title: "Video uploaded!",
            description: "Your video profile has been created successfully.",
          });
        }}
      />
    </div>
  );
}
