import { calculateHaversineDistance, calculatePoints, calculateGuessScore } from './scoring';

describe('Scoring System', () => {
  describe('calculateHaversineDistance', () => {
    it('should calculate distance between two points', () => {
      // New York to London (approximately 5570 km)
      const nyc = { lat: 40.7128, lng: -74.0060 };
      const london = { lat: 51.5074, lng: -0.1278 };
      
      const distance = calculateHaversineDistance(nyc, london);
      expect(distance).toBeCloseTo(5570, -2); // Within 100km
    });

    it('should return 0 for identical points', () => {
      const point = { lat: 40.7128, lng: -74.0060 };
      const distance = calculateHaversineDistance(point, point);
      expect(distance).toBe(0);
    });

    it('should handle coordinates across the international date line', () => {
      const tokyo = { lat: 35.6762, lng: 139.6503 };
      const hawaii = { lat: 21.3099, lng: -157.8581 };
      
      const distance = calculateHaversineDistance(tokyo, hawaii);
      expect(distance).toBeGreaterThan(0);
    });
  });

  describe('calculatePoints', () => {
    it('should give maximum points for perfect guess', () => {
      const points = calculatePoints(0);
      expect(points).toBe(1000);
    });

    it('should give approximately 368 points for 50km distance', () => {
      const points = calculatePoints(50);
      expect(points).toBeCloseTo(368, 0);
    });

    it('should give approximately 135 points for 100km distance', () => {
      const points = calculatePoints(100);
      expect(points).toBeCloseTo(135, 0);
    });

    it('should give 0 points for very large distances', () => {
      const points = calculatePoints(10000);
      expect(points).toBe(0);
    });

    it('should never exceed 1000 points', () => {
      const points = calculatePoints(-10); // Negative distance (shouldn't happen in practice)
      expect(points).toBeLessThanOrEqual(1000);
    });
  });

  describe('calculateGuessScore', () => {
    it('should calculate correct score for a guess', () => {
      const guess = { lat: 40.7128, lng: -74.0060 }; // NYC
      const answer = { lat: 40.7589, lng: -73.9851 }; // Times Square (~8km away)
      
      const result = calculateGuessScore(guess, answer);
      
      expect(result.distanceKm).toBeCloseTo(8, 0);
      expect(result.points).toBeGreaterThan(800); // Should be high score for close guess
      expect(result.points).toBeLessThanOrEqual(1000);
    });

    it('should handle identical coordinates', () => {
      const coordinate = { lat: 40.7128, lng: -74.0060 };
      const result = calculateGuessScore(coordinate, coordinate);
      
      expect(result.distanceKm).toBe(0);
      expect(result.points).toBe(1000);
    });
  });
});
