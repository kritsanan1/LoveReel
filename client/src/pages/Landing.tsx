import { Heart, Video, Users, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="bg-gradient-primary text-white px-6 py-12 text-center">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-center mb-6">
            <Heart className="h-12 w-12 mr-3" />
            <h1 className="text-3xl font-bold">LoveMatch Thailand</h1>
          </div>
          
          <h2 className="text-xl font-semibold mb-4">
            Find Your Perfect Match Through Video
          </h2>
          
          <p className="text-lg opacity-90 mb-8">
            Discover love with video-first profiles, swipe matching, and social media integration
          </p>
          
          <Button 
            onClick={handleLogin}
            className="bg-white text-coral hover:bg-gray-100 text-lg px-8 py-4 rounded-full font-semibold shadow-lg"
          >
            Get Started
          </Button>
          
          <p className="text-sm opacity-80 mt-4">
            Active Matches: 1,247+ users online now
          </p>
        </div>
      </div>

      {/* Features Section */}
      <div className="px-6 py-12 max-w-md mx-auto">
        <h3 className="text-2xl font-bold text-center mb-8 text-dark-grey">
          Why Choose LoveMatch?
        </h3>
        
        <div className="space-y-6">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="bg-gradient-primary p-3 rounded-full">
                  <Video className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-2">Video Profiles</h4>
                  <p className="text-gray-600">
                    Show your personality with 10-30 second video introductions that let your true self shine
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="bg-gradient-primary p-3 rounded-full">
                  <Users className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-2">Smart Matching</h4>
                  <p className="text-gray-600">
                    Location-based discovery within 50km with interest-based algorithms for better matches
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="bg-gradient-primary p-3 rounded-full">
                  <Sparkles className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-2">Social Integration</h4>
                  <p className="text-gray-600">
                    Connect your Facebook and TikTok for enhanced profiles and credible matching
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 text-center">
          <Button 
            onClick={handleLogin}
            className="bg-gradient-primary hover:opacity-90 text-white text-lg px-12 py-4 rounded-full font-semibold shadow-lg"
          >
            Join LoveMatch Today
          </Button>
          
          <p className="text-sm text-gray-500 mt-4">
            Free to join • Safe & Secure • PDPA Compliant
          </p>
        </div>
      </div>
    </div>
  );
}
