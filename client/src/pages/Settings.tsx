import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { ChevronRight, Crown, Shield, Bell, Users, MapPin, Calendar, Heart, HelpCircle, Mail, AlertTriangle, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useEffect } from "react";

export default function Settings() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();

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

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const settingsGroups = [
    {
      title: "Discovery Settings",
      icon: MapPin,
      items: [
        {
          label: "Age Range",
          value: "18 - 35",
          icon: Calendar,
          action: () => toast({ title: "Coming Soon", description: "Age range settings will be available soon." })
        },
        {
          label: "Maximum Distance", 
          value: "25 km",
          icon: MapPin,
          action: () => toast({ title: "Coming Soon", description: "Distance settings will be available soon." })
        },
        {
          label: "Show me",
          value: "Everyone",
          icon: Users,
          action: () => toast({ title: "Coming Soon", description: "Gender preference settings will be available soon." })
        }
      ]
    },
    {
      title: "Account & Privacy",
      icon: Shield,
      items: [
        {
          label: "Privacy Settings",
          value: "Manage who can see your profile",
          icon: Shield,
          action: () => toast({ title: "Coming Soon", description: "Privacy settings will be available soon." })
        },
        {
          label: "Notifications",
          value: "Push, email, SMS",
          icon: Bell,
          action: () => toast({ title: "Coming Soon", description: "Notification settings will be available soon." })
        },
        {
          label: "Connected Accounts",
          value: "Facebook, TikTok",
          icon: Users,
          action: () => toast({ title: "Coming Soon", description: "Social media integration will be available soon." })
        }
      ]
    },
    {
      title: "Support & Help",
      icon: HelpCircle,
      items: [
        {
          label: "Help Center",
          value: "FAQs and guides",
          icon: HelpCircle,
          action: () => toast({ title: "Help Center", description: "Visit our website for comprehensive help guides." })
        },
        {
          label: "Contact Us",
          value: "Get in touch with support",
          icon: Mail,
          action: () => toast({ title: "Contact Support", description: "Email us at support@lovematch.com" })
        },
        {
          label: "Safety Center",
          value: "Report and safety tools",
          icon: AlertTriangle,
          action: () => toast({ title: "Safety First", description: "Report any inappropriate behavior immediately." })
        }
      ]
    }
  ];

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-white border-b p-4 sticky top-0 z-40">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-bold text-dark-grey">Settings</h1>
          <p className="text-gray-600">Manage your preferences</p>
        </div>
      </div>

      <main className="max-w-md mx-auto p-4">
        {/* Premium Upgrade */}
        <Card className="bg-gradient-card border-0 shadow-lg mb-6">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-gradient-primary p-2 rounded-full">
                <Crown className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-lg">LoveMatch Premium</h3>
                <p className="text-sm text-gray-600">Unlock exclusive features</p>
              </div>
            </div>
            
            <div className="space-y-2 mb-4 text-sm">
              <div className="flex items-center space-x-2">
                <Heart className="h-4 w-4 text-coral" />
                <span>Unlimited swipes</span>
              </div>
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-turquoise" />
                <span>See who liked you</span>
              </div>
              <div className="flex items-center space-x-2">
                <Bell className="h-4 w-4 text-yellow-500" />
                <span>Boost your profile</span>
              </div>
            </div>
            
            <Button className="w-full bg-gradient-primary hover:opacity-90 text-white rounded-xl py-3 font-medium">
              Upgrade to Premium - ฿149/month
            </Button>
          </CardContent>
        </Card>

        {/* Settings Groups */}
        {settingsGroups.map((group, groupIndex) => (
          <Card key={groupIndex} className="border-0 shadow-sm mb-4">
            <CardContent className="p-6">
              <div className="flex items-center space-x-2 mb-4">
                <group.icon className="h-5 w-5 text-coral" />
                <h3 className="font-bold text-lg">{group.title}</h3>
              </div>
              
              <div className="space-y-4">
                {group.items.map((item, itemIndex) => (
                  <button
                    key={itemIndex}
                    onClick={item.action}
                    className="flex justify-between items-center w-full text-left hover:bg-gray-50 -mx-2 px-2 py-2 rounded-lg transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <item.icon className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="font-medium">{item.label}</p>
                        <p className="text-sm text-gray-600">{item.value}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Quick Toggles */}
        <Card className="border-0 shadow-sm mb-6">
          <CardContent className="p-6">
            <h3 className="font-bold text-lg mb-4">Quick Settings</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium">Show Distance</p>
                  <p className="text-sm text-gray-600">Display distance to matches</p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium">Online Status</p>
                  <p className="text-sm text-gray-600">Show when you're active</p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium">Push Notifications</p>
                  <p className="text-sm text-gray-600">Get notified of new matches</p>
                </div>
                <Switch defaultChecked />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Account Actions */}
        <Card className="border-0 shadow-sm mb-6">
          <CardContent className="p-6">
            <h3 className="font-bold text-lg mb-4">Account</h3>
            
            <div className="space-y-3">
              <Button
                onClick={handleLogout}
                variant="outline"
                className="w-full justify-start text-red-600 border-red-200 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start text-red-600 border-red-200 hover:bg-red-50"
                onClick={() => toast({
                  title: "Account Deletion",
                  description: "Contact support to delete your account permanently.",
                  variant: "destructive"
                })}
              >
                <AlertTriangle className="h-4 w-4 mr-2" />
                Delete Account
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* App Info */}
        <div className="text-center text-gray-500 text-sm">
          <p>LoveMatch Thailand v1.0.0</p>
          <p className="mt-1">Made with ❤️ in Thailand</p>
        </div>
      </main>
    </div>
  );
}
