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

  const navItems = [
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

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 z-40">
      <div className="max-w-md mx-auto">
        <div className="flex justify-around">
          {navItems.map((item) => {
            const isActive = location === item.path;
            const Icon = item.icon;
            
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  "flex flex-col items-center p-2 relative transition-colors",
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
        </div>
      </div>
    </nav>
  );
}
