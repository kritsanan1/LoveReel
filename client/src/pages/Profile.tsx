import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Edit3, MapPin, Heart, Eye, Star, Plus, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import type { User, Video, UpdateUserProfile } from "@shared/schema";

interface UserStats {
  matchCount: number;
  videoViews: number;
  superLikes: number;
  unreadMessages: number;
}

export default function Profile() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<UpdateUserProfile>({});

  const { data: stats } = useQuery<UserStats>({
    queryKey: ["/api/stats"],
    retry: false,
  });

  const { data: userVideos } = useQuery<Video[]>({
    queryKey: ["/api/videos/user", user?.id],
    enabled: !!user?.id,
    retry: false,
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: UpdateUserProfile) => {
      const response = await apiRequest('PUT', '/api/profile', data);
      return response.json();
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(["/api/auth/user"], updatedUser);
      setIsEditing(false);
      toast({
        title: "Profile updated!",
        description: "Your profile has been successfully updated.",
      });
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
        description: "Failed to update profile. Please try again.",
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

  useEffect(() => {
    if (user && isEditing) {
      setEditForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        bio: user.bio || '',
        age: user.age || undefined,
        location: user.location || '',
        interests: user.interests || [],
      });
    }
  }, [user, isEditing]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center pb-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-coral"></div>
      </div>
    );
  }

  const displayName = user.firstName ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ''}` : 'User';

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const handleUpdateProfile = () => {
    updateProfileMutation.mutate(editForm);
  };

  const addInterest = (interest: string) => {
    if (interest.trim() && editForm.interests && !editForm.interests.includes(interest.trim())) {
      setEditForm(prev => ({
        ...prev,
        interests: [...(prev.interests || []), interest.trim()]
      }));
    }
  };

  const removeInterest = (interest: string) => {
    setEditForm(prev => ({
      ...prev,
      interests: (prev.interests || []).filter(i => i !== interest)
    }));
  };

  return (
    <div className="pb-20">
      {/* Profile Header */}
      <div className="bg-gradient-primary text-white p-6 text-center relative">
        <Button
          onClick={handleLogout}
          variant="ghost"
          size="icon"
          className="absolute top-4 right-4 text-white hover:bg-white/20"
        >
          <LogOut className="h-5 w-5" />
        </Button>
        
        <div className="relative inline-block mb-4">
          <img 
            src={user.profileImageUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&auto=format&fit=crop&w=120&h=120"} 
            alt="Your profile" 
            className="w-24 h-24 rounded-full mx-auto object-cover border-4 border-white"
          />
          <Button
            size="sm"
            className="absolute bottom-0 right-0 bg-white text-coral hover:bg-gray-100 rounded-full w-8 h-8 p-0"
          >
            <Edit3 className="h-4 w-4" />
          </Button>
        </div>
        
        <h2 className="text-2xl font-bold">{displayName}</h2>
        {user.age && <p className="opacity-90">{user.age} years old</p>}
        {user.location && (
          <p className="opacity-90 flex items-center justify-center gap-1 mt-1">
            <MapPin className="h-4 w-4" />
            {user.location}
          </p>
        )}
        
        <Button
          onClick={() => setIsEditing(!isEditing)}
          className="mt-3 bg-white/20 hover:bg-white/30 rounded-full px-4 py-2 text-sm"
        >
          <Edit3 className="h-4 w-4 mr-2" />
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </Button>
      </div>

      <main className="max-w-md mx-auto p-4">
        {/* Profile Stats */}
        {stats && (
          <Card className="border-0 shadow-sm mb-6">
            <CardContent className="p-0">
              <div className="grid grid-cols-3 divide-x">
                <div className="p-4 text-center">
                  <div className="text-2xl font-bold text-coral">{stats.matchCount}</div>
                  <div className="text-sm text-gray-600">Matches</div>
                </div>
                <div className="p-4 text-center">
                  <div className="text-2xl font-bold text-turquoise">{stats.videoViews}</div>
                  <div className="text-sm text-gray-600">Video Views</div>
                </div>
                <div className="p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-500">{stats.superLikes}</div>
                  <div className="text-sm text-gray-600">Super Likes</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Edit Profile Form */}
        {isEditing ? (
          <Card className="border-0 shadow-sm mb-6">
            <CardContent className="p-6 space-y-4">
              <h3 className="font-bold text-lg">Edit Profile</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={editForm.firstName || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, firstName: e.target.value }))}
                    placeholder="Enter first name"
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={editForm.lastName || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, lastName: e.target.value }))}
                    placeholder="Enter last name"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={editForm.age || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, age: parseInt(e.target.value) || undefined }))}
                    placeholder="Enter age"
                  />
                </div>
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={editForm.location || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="Enter location"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={editForm.bio || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell others about yourself..."
                  rows={4}
                />
              </div>
              
              <div>
                <Label>Interests</Label>
                <div className="flex flex-wrap gap-2 mt-2 mb-2">
                  {(editForm.interests || []).map((interest, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="bg-coral/10 text-coral cursor-pointer"
                      onClick={() => removeInterest(interest)}
                    >
                      {interest} ×
                    </Badge>
                  ))}
                </div>
                <Input
                  placeholder="Add an interest and press Enter"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      addInterest(e.currentTarget.value);
                      e.currentTarget.value = '';
                    }
                  }}
                />
              </div>
              
              <div className="flex space-x-3">
                <Button
                  onClick={handleUpdateProfile}
                  disabled={updateProfileMutation.isPending}
                  className="flex-1 bg-gradient-primary hover:opacity-90 text-white"
                >
                  {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button
                  onClick={() => setIsEditing(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Profile Display */
          <>
            {/* My Photos & Videos */}
            <Card className="border-0 shadow-sm mb-6">
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-3">My Photos & Videos</h3>
                <div className="grid grid-cols-3 gap-3">
                  {userVideos && userVideos.slice(0, 2).map((video) => (
                    <div key={video.id} className="aspect-square rounded-xl overflow-hidden bg-gray-100 relative">
                      <video
                        src={video.url}
                        poster={video.thumbnail}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                        <Eye className="h-6 w-6 text-white" />
                      </div>
                    </div>
                  ))}
                  
                  <div className="aspect-square rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-300 cursor-pointer hover:bg-gray-200 transition-colors">
                    <Plus className="h-8 w-8" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* About Me */}
            <Card className="border-0 shadow-sm mb-6">
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-3">About Me</h3>
                <div className="space-y-3">
                  {user.bio ? (
                    <div>
                      <label className="text-sm text-gray-600">Bio</label>
                      <p className="mt-1">{user.bio}</p>
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500">
                      <p>No bio added yet.</p>
                      <Button
                        onClick={() => setIsEditing(true)}
                        variant="outline"
                        className="mt-2"
                      >
                        Add Bio
                      </Button>
                    </div>
                  )}
                  
                  {user.interests && user.interests.length > 0 && (
                    <div>
                      <label className="text-sm text-gray-600">Interests</label>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {user.interests.map((interest, index) => (
                          <Badge
                            key={index}
                            className="bg-coral/10 text-coral"
                          >
                            {interest}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}
