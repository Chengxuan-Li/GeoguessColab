/**
 * Scoring utilities for GeoGuessColab
 * Implements Haversine distance calculation and exponential point scoring
 */

import { Coordinate } from '../types';

// Earth's radius in kilometers
const EARTH_RADIUS_KM = 6371;

/**
 * Calculate the Haversine distance between two coordinates in kilometers
 * @param coord1 First coordinate
 * @param coord2 Second coordinate
 * @returns Distance in kilometers
 */
export function calculateHaversineDistance(coord1: Coordinate, coord2: Coordinate): number {
  const { lat: lat1, lng: lng1 } = coord1;
  const { lat: lat2, lng: lng2 } = coord2;

  // Convert degrees to radians
  const lat1Rad = (lat1 * Math.PI) / 180;
  const lat2Rad = (lat2 * Math.PI) / 180;
  const deltaLatRad = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLngRad = ((lng2 - lng1) * Math.PI) / 180;

  // Haversine formula
  const a =
    Math.sin(deltaLatRad / 2) * Math.sin(deltaLatRad / 2) +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.sin(deltaLngRad / 2) * Math.sin(deltaLngRad / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  return EARTH_RADIUS_KM * c;
}

/**
 * Calculate points awarded based on distance using exponential decay
 * Formula: points = max(0, round(1000 * exp(-distance_km / 50)))
 * 
 * @param distanceKm Distance in kilometers
 * @returns Points awarded (0-1000)
 */
export function calculatePoints(distanceKm: number): number {
  const points = Math.max(0, Math.round(1000 * Math.exp(-distanceKm / 50)));
  return Math.min(points, 1000); // Cap at 1000 points
}

/**
 * Calculate points for a guess given the correct answer
 * @param guess The contender's guess coordinate
 * @param answer The correct answer coordinate
 * @returns Object containing distance and points
 */
export function calculateGuessScore(guess: Coordinate, answer: Coordinate): {
  distanceKm: number;
  points: number;
} {
  const distanceKm = calculateHaversineDistance(guess, answer);
  const points = calculatePoints(distanceKm);
  
  return {
    distanceKm: Math.round(distanceKm * 100) / 100, // Round to 2 decimal places
    points,
  };
}

/**
 * Get scoring information for different distance ranges
 * Useful for displaying scoring guidelines to users
 */
export function getScoringGuidelines(): Array<{
  distanceRange: string;
  pointsRange: string;
  description: string;
}> {
  return [
    {
      distanceRange: '0-1 km',
      pointsRange: '1000 points',
      description: 'Perfect guess!',
    },
    {
      distanceRange: '1-5 km',
      pointsRange: '900-990 points',
      description: 'Excellent guess',
    },
    {
      distanceRange: '5-20 km',
      pointsRange: '670-900 points',
      description: 'Great guess',
    },
    {
      distanceRange: '20-50 km',
      pointsRange: '368-670 points',
      description: 'Good guess',
    },
    {
      distanceRange: '50-100 km',
      pointsRange: '135-368 points',
      description: 'Decent guess',
    },
    {
      distanceRange: '100-200 km',
      pointsRange: '18-135 points',
      description: 'Poor guess',
    },
    {
      distanceRange: '200+ km',
      pointsRange: '0-18 points',
      description: 'Very poor guess',
    },
  ];
}

/**
 * Validate that coordinates are within valid ranges
 * @param coord Coordinate to validate
 * @returns True if valid, false otherwise
 */
export function isValidCoordinate(coord: Coordinate): boolean {
  return (
    coord.lat >= -90 &&
    coord.lat <= 90 &&
    coord.lng >= -180 &&
    coord.lng <= 180 &&
    !isNaN(coord.lat) &&
    !isNaN(coord.lng)
  );
}

/**
 * Format distance for display
 * @param distanceKm Distance in kilometers
 * @returns Formatted distance string
 */
export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m`;
  } else if (distanceKm < 100) {
    return `${Math.round(distanceKm * 10) / 10}km`;
  } else {
    return `${Math.round(distanceKm)}km`;
  }
}

/**
 * Format points for display
 * @param points Points value
 * @returns Formatted points string
 */
export function formatPoints(points: number): string {
  return `${points.toLocaleString()} pts`;
}

/**
 * Get performance rating based on points
 * @param points Points achieved
 * @returns Performance rating string
 */
export function getPerformanceRating(points: number): string {
  if (points >= 900) return 'Excellent';
  if (points >= 700) return 'Great';
  if (points >= 500) return 'Good';
  if (points >= 300) return 'Fair';
  if (points >= 100) return 'Poor';
  return 'Very Poor';
}

/**
 * Calculate average distance from multiple guesses
 * @param distances Array of distances in kilometers
 * @returns Average distance
 */
export function calculateAverageDistance(distances: number[]): number {
  if (distances.length === 0) return 0;
  const sum = distances.reduce((acc, dist) => acc + dist, 0);
  return Math.round((sum / distances.length) * 100) / 100;
}

/**
 * Calculate total score from multiple round scores
 * @param roundScores Array of points from each round
 * @returns Total score
 */
export function calculateTotalScore(roundScores: number[]): number {
  return roundScores.reduce((total, score) => total + score, 0);
}
