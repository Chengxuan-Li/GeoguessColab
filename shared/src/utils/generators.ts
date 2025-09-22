/**
 * Utility functions for generating IDs, keys, and other identifiers
 */

import { sessionKeySchema } from '../validation/schemas';

/**
 * Generate a random session key
 * @param length Length of the session key
 * @returns Generated session key
 */
export function generateSessionKey(length: number = 6): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  // Validate the generated key
  const validation = sessionKeySchema.safeParse(result);
  if (!validation.success) {
    // Fallback to a guaranteed valid key
    return 'GAME' + Math.random().toString(36).substr(2, 2).toUpperCase();
  }
  
  return result;
}

/**
 * Generate a unique contender nickname with suffix if needed
 * @param baseNickname Base nickname
 * @param existingNicknames Array of existing nicknames
 * @returns Unique nickname
 */
export function generateUniqueNickname(baseNickname: string, existingNicknames: string[]): string {
  if (!existingNicknames.includes(baseNickname)) {
    return baseNickname;
  }
  
  let counter = 1;
  let uniqueNickname = `${baseNickname}${counter}`;
  
  while (existingNicknames.includes(uniqueNickname)) {
    counter++;
    uniqueNickname = `${baseNickname}${counter}`;
  }
  
  return uniqueNickname;
}

/**
 * Generate a random UUID v4
 * @returns UUID string
 */
export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Generate a short ID for temporary use
 * @param length Length of the ID
 * @returns Short ID string
 */
export function generateShortId(length: number = 8): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return result;
}

/**
 * Generate a secure random token
 * @param length Length of the token in bytes
 * @returns Base64 encoded token
 */
export function generateSecureToken(length: number = 32): string {
  if (typeof globalThis !== 'undefined' && globalThis.crypto && globalThis.crypto.getRandomValues) {
    // Browser environment
    const array = new Uint8Array(length);
    globalThis.crypto.getRandomValues(array);
    return btoa(String.fromCharCode(...array));
  } else if (typeof require !== 'undefined') {
    // Node.js environment
    const crypto = require('crypto');
    return crypto.randomBytes(length).toString('base64');
  } else {
    // Fallback for other environments
    const array = new Uint8Array(length);
    for (let i = 0; i < length; i++) {
      array[i] = Math.floor(Math.random() * 256);
    }
    return btoa(String.fromCharCode(...array));
  }
}

/**
 * Generate a filename with timestamp
 * @param prefix Filename prefix
 * @param extension File extension
 * @returns Generated filename
 */
export function generateTimestampFilename(prefix: string = 'file', extension: string = ''): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 5);
  return `${prefix}_${timestamp}_${random}${extension ? '.' + extension : ''}`;
}

/**
 * Generate a question order index
 * @param existingOrderIndices Array of existing order indices
 * @returns Next available order index
 */
export function generateOrderIndex(existingOrderIndices: number[]): number {
  if (existingOrderIndices.length === 0) {
    return 0;
  }
  
  const maxIndex = Math.max(...existingOrderIndices);
  return maxIndex + 1;
}

/**
 * Generate a random color for map markers
 * @returns Hex color string
 */
export function generateMarkerColor(): string {
  const colors = [
    '#FF6B6B', // Red
    '#4ECDC4', // Teal
    '#45B7D1', // Blue
    '#96CEB4', // Green
    '#FFEAA7', // Yellow
    '#DDA0DD', // Plum
    '#98D8C8', // Mint
    '#F7DC6F', // Gold
    '#BB8FCE', // Light Purple
    '#85C1E9', // Light Blue
  ];
  
  return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * Generate a display name from coordinates
 * @param lat Latitude
 * @param lng Longitude
 * @returns Formatted coordinate string
 */
export function generateCoordinateDisplayName(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  
  return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lng).toFixed(4)}°${lngDir}`;
}

/**
 * Generate a game session display name
 * @param sessionKey Session key
 * @param createdAt Creation date
 * @returns Formatted session name
 */
export function generateSessionDisplayName(sessionKey: string, createdAt: Date): string {
  const dateStr = createdAt.toLocaleDateString();
  const timeStr = createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${sessionKey} (${dateStr} ${timeStr})`;
}

/**
 * Generate a round display name
 * @param roundIndex Round index (0-based)
 * @param totalRounds Total number of rounds
 * @returns Formatted round name
 */
export function generateRoundDisplayName(roundIndex: number, totalRounds: number): string {
  return `Round ${roundIndex + 1} of ${totalRounds}`;
}
