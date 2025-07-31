import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import LocationHeatMap from "@/components/LocationHeatMap";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { TrendingUp, Users, Heart, MessageCircle, MapPin, Activity } from "lucide-react";

interface EngagementStats {
  totalMatches: number;
  totalVideos: number;
  totalViews: number;
  totalLikes: number;
  unreadMessages: number;
  responseRate: number;
  profileCompleteness: number;
  lastActive: string;
}

export default function Analytics() {
  const { user, isLoading } = useAuth();
  const [selectedLocation, setSelectedLocation] = useState<any>(null);

  const { data: engagement, isLoading: engagementLoading } = useQuery<EngagementStats>({
    queryKey: ['/api/analytics/engagement'],
    retry: false,
  });

  const { data: stats } = useQuery<{
    matchCount: number;
    videoViews: number;
    superLikes: number;
    unreadMessages: number;
  }>({
    queryKey: ['/api/stats'],
    retry: false,
  });

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  const mockChartData = [
    { name: 'Bangkok', users: 4, matches: 60 },
    { name: 'Chiang Mai', users: 2, matches: 40 },
    { name: 'Phuket', users: 2, matches: 35 },
    { name: 'Pattaya', users: 1, matches: 25 },
  ];

  const activityData = [
    { day: 'Mon', swipes: 12, matches: 2 },
    { day: 'Tue', swipes: 19, matches: 3 },
    { day: 'Wed', swipes: 15, matches: 1 },
    { day: 'Thu', swipes: 22, matches: 4 },
    { day: 'Fri', swipes: 28, matches: 5 },
    { day: 'Sat', swipes: 35, matches: 6 },
    { day: 'Sun', swipes: 18, matches: 2 },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="pb-16 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 min-h-screen">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-gradient-to-r from-purple-600 to-pink-600 p-4 shadow-lg">
        <h1 className="text-2xl font-bold text-white">Analytics Dashboard</h1>
        <p className="text-purple-100 text-sm">Insights into your LoveMatch experience</p>
      </div>

      <div className="p-4 space-y-6">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 gap-1">
            <TabsTrigger value="overview" className="flex items-center gap-1 text-xs sm:text-sm px-2 py-2">
              <Activity className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden xs:inline">Overview</span>
              <span className="xs:hidden">Stats</span>
            </TabsTrigger>
            <TabsTrigger value="heatmap" className="flex items-center gap-1 text-xs sm:text-sm px-2 py-2">
              <MapPin className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden xs:inline">Heat Map</span>
              <span className="xs:hidden">Map</span>
            </TabsTrigger>
            <TabsTrigger value="activity" className="flex items-center gap-1 text-xs sm:text-sm px-2 py-2">
              <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden xs:inline">Activity</span>
              <span className="xs:hidden">Trends</span>
            </TabsTrigger>
            <TabsTrigger value="insights" className="flex items-center gap-1 text-xs sm:text-sm px-2 py-2">
              <Heart className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden xs:inline">Insights</span>
              <span className="xs:hidden">Tips</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <Card>
                <CardContent className="p-3 sm:p-4 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-blue-600">{stats?.matchCount || 0}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground flex items-center justify-center gap-1">
                    <Heart className="h-3 w-3" />
                    Matches
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-green-600">{stats?.videoViews || 0}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground flex items-center justify-center gap-1">
                    <Users className="h-3 w-3" />
                    Profile Views
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-purple-600">{stats?.superLikes || 0}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground">Super Likes</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4 text-center">
                  <div className="text-xl sm:text-2xl font-bold text-orange-600">{stats?.unreadMessages || 0}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground flex items-center justify-center gap-1">
                    <MessageCircle className="h-3 w-3" />
                    New Messages
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Engagement */}
            {engagement && (
              <Card>
                <CardHeader>
                  <CardTitle>Your Engagement Profile</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-xl font-bold text-primary">{engagement.responseRate}%</div>
                      <div className="text-sm text-muted-foreground">Response Rate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-green-600">{engagement.profileCompleteness}%</div>
                      <div className="text-sm text-muted-foreground">Profile Complete</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-blue-600">{engagement.totalVideos}</div>
                      <div className="text-sm text-muted-foreground">Videos Uploaded</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-purple-600">{engagement.totalViews}</div>
                      <div className="text-sm text-muted-foreground">Total Views</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Location Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>User Distribution by City</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={mockChartData} margin={{ top: 20, right: 10, left: 10, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="users" fill="#8884d8" name="Active Users" />
                    <Bar dataKey="matches" fill="#82ca9d" name="Match Rate %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="heatmap" className="space-y-4">
            <LocationHeatMap onLocationSelect={setSelectedLocation} />
            
            {selectedLocation && (
              <Card>
                <CardHeader>
                  <CardTitle>Location Insights: {selectedLocation.city}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground mb-4">
                    Detailed analytics for users in {selectedLocation.city}, {selectedLocation.province}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium mb-2">User Demographics</h4>
                      <p className="text-sm">Average age: {selectedLocation.avgAge} years</p>
                      <p className="text-sm">Active users: {selectedLocation.userCount}</p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Engagement Metrics</h4>
                      <p className="text-sm">Match success rate: {selectedLocation.matchRate}%</p>
                      <p className="text-sm">Activity level: High</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Weekly Activity Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={activityData} margin={{ top: 20, right: 10, left: 10, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Line type="monotone" dataKey="swipes" stroke="#8884d8" name="Swipes" strokeWidth={2} />
                    <Line type="monotone" dataKey="matches" stroke="#82ca9d" name="Matches" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Swipe Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Right Swipes', value: 65 },
                          { name: 'Left Swipes', value: 30 },
                          { name: 'Super Likes', value: 5 }
                        ]}
                        cx="50%"
                        cy="50%"
                        outerRadius={60}
                        fill="#8884d8"
                        dataKey="value"
                        label={false}
                      >
                        {[65, 30, 5].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Best Active Times</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Evening (6-9 PM)</span>
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: '85%' }}></div>
                      </div>
                      <span className="text-sm font-medium">85%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Weekend (Sat-Sun)</span>
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div className="bg-green-600 h-2 rounded-full" style={{ width: '72%' }}></div>
                      </div>
                      <span className="text-sm font-medium">72%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Lunch Time (12-2 PM)</span>
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div className="bg-purple-600 h-2 rounded-full" style={{ width: '58%' }}></div>
                      </div>
                      <span className="text-sm font-medium">58%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="insights" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Profile Optimization Tips</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                    <div>
                      <p className="font-medium text-sm">Add more photos</p>
                      <p className="text-xs text-muted-foreground">Profiles with 4+ photos get 3x more matches</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-2"></div>
                    <div>
                      <p className="font-medium text-sm">Update your bio</p>
                      <p className="text-xs text-muted-foreground">Mention your hobbies and interests</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-purple-500 mt-2"></div>
                    <div>
                      <p className="font-medium text-sm">Upload a video</p>
                      <p className="text-xs text-muted-foreground">Video profiles get 5x more engagement</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Success Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Match Quality Score</span>
                        <span className="font-medium">8.5/10</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-green-600 h-2 rounded-full" style={{ width: '85%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Profile Attractiveness</span>
                        <span className="font-medium">7.8/10</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: '78%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Conversation Starter</span>
                        <span className="font-medium">9.2/10</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-purple-600 h-2 rounded-full" style={{ width: '92%' }}></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Personalized Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                    <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">Boost Your Visibility</h4>
                    <p className="text-sm text-blue-600 dark:text-blue-300">
                      You're most active on weekends. Try using the app during weekday evenings for better match rates.
                    </p>
                  </div>
                  <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                    <h4 className="font-medium text-green-800 dark:text-green-200 mb-2">Expand Your Reach</h4>
                    <p className="text-sm text-green-600 dark:text-green-300">
                      Consider increasing your distance range. Users within 50km have high compatibility with you.
                    </p>
                  </div>
                  <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg">
                    <h4 className="font-medium text-purple-800 dark:text-purple-200 mb-2">Interest Alignment</h4>
                    <p className="text-sm text-purple-600 dark:text-purple-300">
                      Your interests align well with users in Bangkok and Chiang Mai. Focus your searches there.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}