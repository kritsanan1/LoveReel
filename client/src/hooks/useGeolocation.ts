import { useState, useEffect, useCallback } from "react";

interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  error: string | null;
  isLoading: boolean;
  isSupported: boolean;
}

interface GeolocationOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
  watch?: boolean;
}

export function useGeolocation(options: GeolocationOptions = {}) {
  const {
    enableHighAccuracy = true,
    timeout = 10000,
    maximumAge = 300000, // 5 minutes
    watch = false,
  } = options;

  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    accuracy: null,
    error: null,
    isLoading: false,
    isSupported: 'geolocation' in navigator,
  });

  const updatePosition = useCallback((position: GeolocationPosition) => {
    setState(prev => ({
      ...prev,
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
      error: null,
      isLoading: false,
    }));
  }, []);

  const updateError = useCallback((error: GeolocationPositionError) => {
    let errorMessage: string;
    
    switch (error.code) {
      case error.PERMISSION_DENIED:
        errorMessage = "Location access denied by user";
        break;
      case error.POSITION_UNAVAILABLE:
        errorMessage = "Location information is unavailable";
        break;
      case error.TIMEOUT:
        errorMessage = "Location request timed out";
        break;
      default:
        errorMessage = "An unknown error occurred while retrieving location";
        break;
    }

    setState(prev => ({
      ...prev,
      error: errorMessage,
      isLoading: false,
    }));
  }, []);

  const getCurrentPosition = useCallback(() => {
    if (!state.isSupported) {
      setState(prev => ({
        ...prev,
        error: "Geolocation is not supported by this browser",
      }));
      return;
    }

    setState(prev => ({
      ...prev,
      isLoading: true,
      error: null,
    }));

    const positionOptions: PositionOptions = {
      enableHighAccuracy,
      timeout,
      maximumAge,
    };

    navigator.geolocation.getCurrentPosition(
      updatePosition,
      updateError,
      positionOptions
    );
  }, [state.isSupported, enableHighAccuracy, timeout, maximumAge, updatePosition, updateError]);

  // Auto-fetch location on mount if watch is enabled
  useEffect(() => {
    if (watch) {
      getCurrentPosition();
    }
  }, [watch, getCurrentPosition]);

  // Watch position changes
  useEffect(() => {
    if (!watch || !state.isSupported) return;

    const positionOptions: PositionOptions = {
      enableHighAccuracy,
      timeout,
      maximumAge,
    };

    const watchId = navigator.geolocation.watchPosition(
      updatePosition,
      updateError,
      positionOptions
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [watch, state.isSupported, enableHighAccuracy, timeout, maximumAge, updatePosition, updateError]);

  // Calculate distance between two coordinates (Haversine formula)
  const calculateDistance = useCallback((
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) => {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance in kilometers
    
    return Math.round(distance * 100) / 100; // Round to 2 decimal places
  }, []);

  // Get formatted distance string
  const getDistanceString = useCallback((
    targetLat: number,
    targetLon: number
  ) => {
    if (!state.latitude || !state.longitude) {
      return null;
    }

    const distance = calculateDistance(
      state.latitude,
      state.longitude,
      targetLat,
      targetLon
    );

    if (distance < 1) {
      return `${Math.round(distance * 1000)}m away`;
    } else {
      return `${distance}km away`;
    }
  }, [state.latitude, state.longitude, calculateDistance]);

  // Request permission explicitly
  const requestPermission = useCallback(async () => {
    if (!state.isSupported) {
      return 'not-supported';
    }

    try {
      const permission = await navigator.permissions.query({ name: 'geolocation' });
      
      if (permission.state === 'granted') {
        getCurrentPosition();
        return 'granted';
      } else if (permission.state === 'prompt') {
        getCurrentPosition(); // This will trigger the permission prompt
        return 'prompt';
      } else {
        setState(prev => ({
          ...prev,
          error: "Location permission denied",
        }));
        return 'denied';
      }
    } catch (error) {
      // Fallback for browsers that don't support permissions API
      getCurrentPosition();
      return 'unknown';
    }
  }, [state.isSupported, getCurrentPosition]);

  return {
    ...state,
    getCurrentPosition,
    calculateDistance,
    getDistanceString,
    requestPermission,
  };
}
