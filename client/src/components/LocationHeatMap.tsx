import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Users, TrendingUp } from "lucide-react";

interface LocationData {
  city: string;
  province: string;
  latitude: number;
  longitude: number;
  userCount: number;
  matchRate: number;
  avgAge: number;
  topInterests: string[];
}

interface HeatMapProps {
  onLocationSelect?: (location: LocationData) => void;
}

export default function LocationHeatMap({ onLocationSelect }: HeatMapProps) {
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);
  const [viewMode, setViewMode] = useState<'density' | 'activity'>('density');

  const { data: locationData, isLoading } = useQuery<LocationData[]>({
    queryKey: ['/api/analytics/locations'],
    queryFn: async () => {
      const response = await fetch('/api/analytics/locations');
      if (!response.ok) throw new Error('Failed to fetch location data');
      return response.json();
    },
    staleTime: 60000, // 1 minute
  });

  // Calculate heat map intensity based on user density
  const getHeatIntensity = (userCount: number, maxUsers: number) => {
    const intensity = (userCount / maxUsers) * 100;
    if (intensity >= 80) return 'very-high';
    if (intensity >= 60) return 'high';
    if (intensity >= 40) return 'medium';
    if (intensity >= 20) return 'low';
    return 'very-low';
  };

  const maxUsers = useMemo(() => {
    if (!locationData) return 0;
    return Math.max(...locationData.map(loc => loc.userCount));
  }, [locationData]);

  const handleLocationClick = (location: LocationData) => {
    setSelectedLocation(location);
    onLocationSelect?.(location);
  };

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Location Heat Map
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-96 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Thailand User Heat Map
          </CardTitle>
          <div className="flex gap-2">
            <Button 
              variant={viewMode === 'density' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('density')}
            >
              <Users className="h-4 w-4 mr-1" />
              Density
            </Button>
            <Button 
              variant={viewMode === 'activity' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('activity')}
            >
              <TrendingUp className="h-4 w-4 mr-1" />
              Activity
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Heat Map Visualization */}
          <div className="relative bg-gradient-to-b from-blue-50 to-green-50 dark:from-blue-950 dark:to-green-950 rounded-lg p-4 sm:p-6 min-h-[300px] sm:min-h-[400px]">
            {/* Thailand Map Background */}
            <div className="absolute inset-0 opacity-10 flex items-center justify-center">
              <div className="text-4xl sm:text-6xl opacity-50">🇹🇭</div>
            </div>

            {/* Location Points */}
            {locationData?.map((location, index) => {
              const intensity = getHeatIntensity(location.userCount, maxUsers);
              const size = viewMode === 'density' 
                ? Math.max(20, (location.userCount / maxUsers) * 60)
                : Math.max(20, (location.matchRate / 100) * 60);
              
              // Position calculation (simplified for Thailand cities)
              const positions = {
                'Bangkok': { x: 45, y: 60 },
                'Chiang Mai': { x: 35, y: 25 },
                'Phuket': { x: 30, y: 85 },
                'Pattaya': { x: 55, y: 65 },
                'Krabi': { x: 25, y: 80 },
                'Hua Hin': { x: 40, y: 70 },
              };

              const cityKey = location.city as keyof typeof positions;
              const position = positions[cityKey] || positions['Bangkok'];

              return (
                <div
                  key={index}
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 touch-manipulation active:scale-95 sm:hover:scale-110 ${
                    selectedLocation?.city === location.city ? 'z-20 scale-110 sm:scale-125' : 'z-10'
                  }`}
                  style={{
                    left: `${position.x}%`,
                    top: `${position.y}%`,
                    width: `${Math.max(size, 24)}px`, // Minimum 24px for touch targets
                    height: `${Math.max(size, 24)}px`,
                  }}
                  onClick={() => handleLocationClick(location)}
                >
                  <div
                    className={`w-full h-full rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white font-bold text-xs ${
                      intensity === 'very-high' ? 'bg-red-500' :
                      intensity === 'high' ? 'bg-orange-500' :
                      intensity === 'medium' ? 'bg-yellow-500' :
                      intensity === 'low' ? 'bg-green-500' :
                      'bg-blue-500'
                    } ${selectedLocation?.city === location.city ? 'ring-2 sm:ring-4 ring-primary' : ''}`}
                  >
                    {location.userCount}
                  </div>
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 text-xs font-medium text-center whitespace-nowrap">
                    {location.city}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-center gap-2 sm:gap-4 text-xs sm:text-sm">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-red-500 flex-shrink-0"></div>
              <span className="truncate">Very High (80%+)</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-orange-500 flex-shrink-0"></div>
              <span className="truncate">High (60-80%)</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-yellow-500 flex-shrink-0"></div>
              <span className="truncate">Medium (40-60%)</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-green-500 flex-shrink-0"></div>
              <span className="truncate">Low (20-40%)</span>
            </div>
            <div className="flex items-center gap-1 col-span-2 sm:col-span-1 justify-center">
              <div className="w-3 h-3 rounded-full bg-blue-500 flex-shrink-0"></div>
              <span className="truncate">Very Low (0-20%)</span>
            </div>
          </div>

          {/* Selected Location Details */}
          {selectedLocation && (
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-lg">
                  {selectedLocation.city}, {selectedLocation.province}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div className="text-center">
                    <div className="text-xl sm:text-2xl font-bold text-primary">{selectedLocation.userCount}</div>
                    <div className="text-xs sm:text-sm text-muted-foreground">Active Users</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl sm:text-2xl font-bold text-green-600">{selectedLocation.matchRate}%</div>
                    <div className="text-xs sm:text-sm text-muted-foreground">Match Rate</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl sm:text-2xl font-bold text-blue-600">{selectedLocation.avgAge}</div>
                    <div className="text-xs sm:text-sm text-muted-foreground">Avg Age</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl sm:text-2xl font-bold text-purple-600">{selectedLocation.topInterests.length}</div>
                    <div className="text-xs sm:text-sm text-muted-foreground">Top Interests</div>
                  </div>
                </div>
                
                {selectedLocation.topInterests.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-medium mb-2">Popular Interests:</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedLocation.topInterests.slice(0, 6).map((interest, idx) => (
                        <Badge key={idx} variant="secondary">{interest}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </CardContent>
    </Card>
  );
}