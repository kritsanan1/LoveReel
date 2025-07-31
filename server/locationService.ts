import { DatabaseStorage } from './dbStorage';

export class LocationService {
  private storage: DatabaseStorage;

  constructor(storage: DatabaseStorage) {
    this.storage = storage;
  }

  // Calculate distance between two points using Haversine formula
  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in kilometers
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  // Get users within specified distance
  async getUsersWithinDistance(
    currentUserId: string, 
    latitude: number, 
    longitude: number, 
    maxDistance: number = 50,
    limit: number = 10
  ) {
    const allUsers = await this.storage.getUsersForDiscovery(currentUserId, 100);
    
    const usersWithDistance = allUsers
      .filter(user => user.latitude && user.longitude)
      .map(user => ({
        ...user,
        distance: this.calculateDistance(
          latitude,
          longitude,
          user.latitude!,
          user.longitude!
        )
      }))
      .filter(user => user.distance <= maxDistance)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, limit);

    return usersWithDistance;
  }
}