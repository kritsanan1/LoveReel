import { Home, Search, Video, MessageCircle, User, Settings, BarChart } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

interface UserStats {
  matchCount: number;
  videoViews: number;
  superLikes: number;
  unreadMessages: number;
}

export default function BottomNavigation() {
  const [location, navigate] = useLocation();
  
  const { data: stats } = useQuery<UserStats>({
    queryKey: ["/api/stats"],
    retry: false,
  });

  // Primary navigation items (always visible)
  const primaryNavItems = [
    {
      path: "/",
      icon: Home,
      label: "Home",
    },
    {
      path: "/discover", 
      icon: Search,
      label: "Discover",
    },
    {
      path: "/videos",
      icon: Video,
      label: "Videos",
    },
    {
      path: "/chat",
      icon: MessageCircle,
      label: "Chat",
      badge: stats?.unreadMessages || 0,
    },
    {
      path: "/profile",
      icon: User,
      label: "Profile",
    },
  ];

  // Secondary navigation items (in settings menu)
  const secondaryNavItems = [
    {
      path: "/analytics",
      icon: BarChart,
      label: "Analytics",
    },
    {
      path: "/settings",
      icon: Settings,
      label: "Settings",
    },
  ];

  const isSecondaryRoute = secondaryNavItems.some(item => item.path === location);

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2 z-40">
      <div className="max-w-md mx-auto">
        <div className="flex justify-around items-center">
          {primaryNavItems.map((item) => {
            const isActive = location === item.path;
            const Icon = item.icon;
            
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  "flex flex-col items-center p-3 relative transition-colors min-w-[44px] min-h-[44px] justify-center",
                  isActive ? "text-coral" : "text-gray-400 hover:text-gray-600"
                )}
              >
                <Icon className="h-5 w-5 mb-1" />
                <span className="text-xs font-medium">{item.label}</span>
                
                {item.badge && item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 bg-coral text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </button>
            );
          })}
          
          {/* More menu for secondary items */}
          <div className="relative">
            <button
              onClick={() => {
                if (isSecondaryRoute) {
                  // If already on a secondary route, go to settings
                  navigate('/settings');
                } else {
                  // Navigate to analytics as primary secondary option
                  navigate('/analytics');
                }
              }}
              className={cn(
                "flex flex-col items-center p-3 relative transition-colors min-w-[44px] min-h-[44px] justify-center",
                isSecondaryRoute ? "text-coral" : "text-gray-400 hover:text-gray-600"
              )}
            >
              <Settings className="h-5 w-5 mb-1" />
              <span className="text-xs font-medium">More</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
