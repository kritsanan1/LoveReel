import { useState, useRef } from "react";
import { Heart, X, Star, MapPin, MessageCircle, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSwipe } from "@/hooks/useSwipe";
import { cn } from "@/lib/utils";
import type { User } from "@shared/schema";

interface SwipeCardProps {
  user: User;
  onSwipe: (direction: 'left' | 'right' | 'super') => void;
  isLoading?: boolean;
}

export default function SwipeCard({ user, onSwipe, isLoading }: SwipeCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [dragStyle, setDragStyle] = useState<{
    transform: string;
    opacity: number;
  }>({ transform: '', opacity: 1 });

  const displayName = user.firstName ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ''}` : 'User';
  const displayAge = user.age ? `, ${user.age}` : '';

  const { bind } = useSwipe({
    onSwipe: (direction) => {
      if (!isLoading) {
        onSwipe(direction);
      }
    },
    onDrag: ({ x, isDragging }) => {
      if (!isDragging) {
        setDragStyle({ transform: '', opacity: 1 });
        return;
      }

      const rotation = x * 0.1;
      const opacity = Math.max(0.7, 1 - Math.abs(x) / 300);
      
      setDragStyle({
        transform: `translateX(${x}px) rotate(${rotation}deg)`,
        opacity,
      });
    },
    threshold: 100,
  });

  const handleButtonSwipe = (direction: 'left' | 'right' | 'super') => {
    if (isLoading) return;
    
    // Add visual feedback
    if (cardRef.current) {
      const transform = direction === 'left' 
        ? 'translateX(-100%) rotate(-10deg)' 
        : direction === 'right'
        ? 'translateX(100%) rotate(10deg)'
        : 'translateY(-100%) scale(1.1)';
      
      cardRef.current.style.transform = transform;
      cardRef.current.style.opacity = '0';
      cardRef.current.style.transition = 'all 0.3s ease-out';
    }
    
    setTimeout(() => onSwipe(direction), 300);
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center p-4">
      <div
        ref={cardRef}
        {...bind}
        className="relative w-full max-w-sm h-5/6 bg-black rounded-3xl overflow-hidden shadow-2xl cursor-grab active:cursor-grabbing"
        style={{
          transform: dragStyle.transform,
          opacity: dragStyle.opacity,
          touchAction: 'none',
        }}
      >
        {/* Background Image/Video */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${user.profileImageUrl || 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=800'})`
          }}
        >
          <div className="absolute inset-0 video-overlay" />
        </div>

        {/* Video Controls (Right Side) */}
        <div className="absolute right-4 bottom-32 flex flex-col space-y-6 text-white z-10">
          <button className="flex flex-col items-center hover:scale-110 transition-transform">
            <Heart className="h-8 w-8 mb-1" />
            <span className="text-xs">234</span>
          </button>
          <button className="flex flex-col items-center hover:scale-110 transition-transform">
            <MessageCircle className="h-8 w-8 mb-1" />
            <span className="text-xs">12</span>
          </button>
          <button className="flex flex-col items-center hover:scale-110 transition-transform">
            <Share2 className="h-8 w-8 mb-1" />
          </button>
        </div>

        {/* Profile Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white z-10">
          <div className="mb-4">
            <h3 className="text-2xl font-bold">
              {displayName}{displayAge}
            </h3>
            {user.location && (
              <p className="flex items-center text-lg mt-1">
                <MapPin className="h-4 w-4 mr-2" />
                <span>{user.location}</span>
              </p>
            )}
          </div>
          
          {user.interests && user.interests.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {user.interests.slice(0, 4).map((interest, index) => (
                <Badge
                  key={index}
                  className="bg-white/20 text-white border-0 hover:bg-white/30"
                >
                  {interest}
                </Badge>
              ))}
            </div>
          )}
          
          {user.bio && (
            <p className="text-base opacity-90 line-clamp-2">
              "{user.bio}"
            </p>
          )}
        </div>

        {/* Swipe Actions */}
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 flex space-x-6 z-20">
          <Button
            onClick={() => handleButtonSwipe('left')}
            disabled={isLoading}
            size="icon"
            className={cn(
              "w-14 h-14 bg-gray-600/80 hover:bg-gray-600 rounded-full text-white border-2 border-white/20",
              isLoading && "opacity-50 cursor-not-allowed"
            )}
          >
            <X className="h-6 w-6" />
          </Button>
          
          <Button
            onClick={() => handleButtonSwipe('right')}
            disabled={isLoading}
            size="icon"
            className={cn(
              "w-16 h-16 bg-gradient-primary hover:opacity-90 rounded-full text-white shadow-lg border-2 border-white/20",
              isLoading && "opacity-50 cursor-not-allowed"
            )}
          >
            <Heart className="h-7 w-7" />
          </Button>
          
          <Button
            onClick={() => handleButtonSwipe('super')}
            disabled={isLoading}
            size="icon"
            className={cn(
              "w-14 h-14 bg-blue-500/80 hover:bg-blue-500 rounded-full text-white border-2 border-white/20",
              isLoading && "opacity-50 cursor-not-allowed"
            )}
          >
            <Star className="h-6 w-6" />
          </Button>
        </div>

        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-30">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
          </div>
        )}
      </div>
    </div>
  );
}
