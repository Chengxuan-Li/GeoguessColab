/**
 * Validation utilities for GeoGuessColab
 */

import { Coordinate } from '../types';

/**
 * Validate latitude value
 * @param lat Latitude value
 * @returns True if valid latitude
 */
export function isValidLatitude(lat: number): boolean {
  return !isNaN(lat) && lat >= -90 && lat <= 90;
}

/**
 * Validate longitude value
 * @param lng Longitude value
 * @returns True if valid longitude
 */
export function isValidLongitude(lng: number): boolean {
  return !isNaN(lng) && lng >= -180 && lng <= 180;
}

/**
 * Validate coordinate object
 * @param coord Coordinate to validate
 * @returns True if valid coordinate
 */
export function isValidCoordinate(coord: Coordinate): boolean {
  return isValidLatitude(coord.lat) && isValidLongitude(coord.lng);
}

/**
 * Validate nickname format
 * @param nickname Nickname to validate
 * @returns True if valid nickname
 */
export function isValidNickname(nickname: string): boolean {
  if (!nickname || typeof nickname !== 'string') return false;
  if (nickname.length < 2 || nickname.length > 20) return false;
  return /^[a-zA-Z0-9\s_]+$/.test(nickname);
}

/**
 * Validate session key format
 * @param key Session key to validate
 * @returns True if valid session key
 */
export function isValidSessionKey(key: string): boolean {
  if (!key || typeof key !== 'string') return false;
  if (key.length < 4 || key.length > 10) return false;
  return /^[A-Z0-9]+$/.test(key);
}

/**
 * Validate image URL
 * @param url URL to validate
 * @returns True if valid image URL
 */
export function isValidImageUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  
  try {
    const parsedUrl = new URL(url);
    const validProtocols = ['http:', 'https:'];
    if (!validProtocols.includes(parsedUrl.protocol)) return false;
    
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
    const pathname = parsedUrl.pathname.toLowerCase();
    return imageExtensions.some(ext => pathname.endsWith(ext));
  } catch {
    return false;
  }
}

/**
 * Validate file size (in bytes)
 * @param size File size in bytes
 * @param maxSize Maximum allowed size in bytes
 * @returns True if valid file size
 */
export function isValidFileSize(size: number, maxSize: number = 10 * 1024 * 1024): boolean {
  return !isNaN(size) && size > 0 && size <= maxSize;
}

/**
 * Validate image MIME type
 * @param mimeType MIME type to validate
 * @returns True if valid image MIME type
 */
export function isValidImageMimeType(mimeType: string): boolean {
  if (!mimeType || typeof mimeType !== 'string') return false;
  const validTypes = [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml'
  ];
  return validTypes.includes(mimeType.toLowerCase());
}

/**
 * Sanitize nickname by removing invalid characters and trimming
 * @param nickname Raw nickname input
 * @returns Sanitized nickname
 */
export function sanitizeNickname(nickname: string): string {
  if (!nickname || typeof nickname !== 'string') return '';
  
  return nickname
    .trim()
    .replace(/[^a-zA-Z0-9\s_]/g, '') // Remove invalid characters
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .substring(0, 20); // Limit length
}

/**
 * Sanitize session key by converting to uppercase and removing invalid characters
 * @param key Raw session key input
 * @returns Sanitized session key
 */
export function sanitizeSessionKey(key: string): string {
  if (!key || typeof key !== 'string') return '';
  
  return key
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '') // Remove invalid characters
    .substring(0, 10); // Limit length
}

/**
 * Validate game settings
 * @param settings Game settings object
 * @returns True if valid settings
 */
export function isValidGameSettings(settings: any): boolean {
  if (!settings || typeof settings !== 'object') return false;
  
  const { roundsTotal, roundDurationSec, selectionMode, allowReguess } = settings;
  
  if (!Number.isInteger(roundsTotal) || roundsTotal < 1 || roundsTotal > 50) return false;
  if (!Number.isInteger(roundDurationSec) || roundDurationSec < 10 || roundDurationSec > 600) return false;
  if (!['ordered', 'random'].includes(selectionMode)) return false;
  if (typeof allowReguess !== 'boolean') return false;
  
  return true;
}

/**
 * Validate password strength
 * @param password Password to validate
 * @returns True if password meets requirements
 */
export function isValidPassword(password: string): boolean {
  if (!password || typeof password !== 'string') return false;
  return password.length >= 8;
}

/**
 * Normalize coordinate values to ensure they're within valid ranges
 * @param coord Coordinate to normalize
 * @returns Normalized coordinate
 */
export function normalizeCoordinate(coord: Coordinate): Coordinate {
  let { lat, lng } = coord;
  
  // Normalize latitude
  if (lat < -90) lat = -90;
  if (lat > 90) lat = 90;
  
  // Normalize longitude
  while (lng < -180) lng += 360;
  while (lng > 180) lng -= 360;
  
  return { lat, lng };
}

/**
 * Check if two coordinates are approximately equal (within tolerance)
 * @param coord1 First coordinate
 * @param coord2 Second coordinate
 * @param tolerance Tolerance in decimal degrees
 * @returns True if coordinates are approximately equal
 */
export function coordinatesEqual(coord1: Coordinate, coord2: Coordinate, tolerance: number = 0.0001): boolean {
  return (
    Math.abs(coord1.lat - coord2.lat) < tolerance &&
    Math.abs(coord1.lng - coord2.lng) < tolerance
  );
}
