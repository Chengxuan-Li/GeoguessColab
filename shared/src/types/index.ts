// Core Game Types
export interface Session {
  id: string;
  key: string; // Human-shareable session key
  status: SessionStatus;
  settings: GameSettings;
  currentRoundIndex: number;
  createdAt: Date;
  updatedAt: Date;
}

export type SessionStatus = 'LOBBY' | 'IN_ROUND' | 'REVEAL' | 'FINISHED';

export interface GameSettings {
  roundsTotal: number;
  roundDurationSec: number;
  selectionMode: 'ordered' | 'random';
  allowReguess: boolean;
}

export interface Question {
  id: string;
  imageUrl: string;
  answerLat: number;
  answerLng: number;
  title?: string;
  hint?: string;
  active: boolean;
  orderIndex?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Round {
  id: string;
  sessionId: string;
  questionId: string;
  roundIndex: number;
  startedAt: Date;
  endedAt?: Date;
}

export interface Contender {
  id: string;
  sessionId: string;
  nickname: string; // Unique per session
  connected: boolean;
  scoreTotal: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Guess {
  id: string;
  roundId: string;
  contenderId: string;
  lat: number;
  lng: number;
  submittedAt: Date;
}

export interface Admin {
  id: string;
  username: string;
  passwordHash: string;
  createdAt: Date;
}

// Game State Types
export interface SessionSnapshot {
  session: Session;
  contenders: Contender[];
  currentRound?: Round;
  leaderboard: LeaderboardEntry[];
}

export interface LeaderboardEntry {
  contenderId: string;
  nickname: string;
  totalPoints: number;
  roundsPlayed: number;
  averageDistance: number;
}

export interface RoundResult {
  roundIndex: number;
  question: Question;
  truth: {
    lat: number;
    lng: number;
  };
  results: ContenderResult[];
}

export interface ContenderResult {
  contenderId: string;
  nickname: string;
  guess: {
    lat: number;
    lng: number;
  };
  distanceKm: number;
  pointsAwarded: number;
  roundScoreTotal: number;
}

// Socket Event Types
export interface SocketEvents {
  // Client -> Server
  'session:join': { key: string; nickname: string };
  'session:request': { key: string };
  'admin:login': { adminPassword: string };
  'admin:getCurrentSession': {};
  'admin:session:createOrJoin': { key?: string };
  'admin:session:createNew': { key?: string };
  'admin:settings:update': { settings: Partial<GameSettings> };
  'admin:round:start': {};
  'admin:round:forceEnd': {};
  'guess:submit': { lat: number; lng: number };

  // Server -> Client
  'session:state': { sessionSnapshot: SessionSnapshot };
  'lobby:update': { contenders: Contender[] };
  'round:begin': {
    roundIndex: number;
    total: number;
    imageUrl: string;
    timeRemainingSec: number;
  };
  'round:tick': { timeRemainingSec: number };
  'round:locked': {};
  'round:reveal': {
    roundResult: RoundResult;
  };
  'leaderboard:update': {
    standings: LeaderboardEntry[];
  };
  'session:ended': {
    finalStandings: LeaderboardEntry[];
    roundResults: RoundResult[];
  };
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Validation and Error Types
export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ApiError extends Error {
  statusCode: number;
  code: string;
  details?: any;
}

// Configuration Types
export interface ServerConfig {
  port: number;
  nodeEnv: string;
  adminPassword: string;
  sessionKeyLength: number;
  databaseUrl: string;
  staticBaseUrl: string;
  corsOrigin: string;
  sessionSecret: string;
  csrfSecret: string;
}

// Utility Types
export type UserRole = 'admin' | 'contender';

export interface UserSession {
  userId: string;
  role: UserRole;
  sessionId?: string; // For contenders
  nickname?: string; // For contenders
  createdAt: Date;
  expiresAt: Date;
}

// Map and Geographic Types
export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface Coordinate {
  lat: number;
  lng: number;
}

export interface MapMarker {
  id: string;
  position: Coordinate;
  type: 'guess' | 'truth';
  contenderId?: string;
  nickname?: string;
}

// File Upload Types
export interface FileUpload {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

export interface QuestionUpload {
  image: FileUpload;
  title?: string;
  hint?: string;
  answerLat: number;
  answerLng: number;
}

// CSV Export Types
export interface CsvExportData {
  sessionKey: string;
  sessionId: string;
  totalRounds: number;
  startedAt: Date;
  endedAt: Date;
  contenders: CsvContenderData[];
  rounds: CsvRoundData[];
}

export interface CsvContenderData {
  nickname: string;
  totalPoints: number;
  roundsPlayed: number;
  averageDistance: number;
  roundResults: CsvRoundResult[];
}

export interface CsvRoundData {
  roundIndex: number;
  questionTitle?: string;
  answerLat: number;
  answerLng: number;
  startedAt: Date;
  endedAt: Date;
}

export interface CsvRoundResult {
  roundIndex: number;
  guessLat: number;
  guessLng: number;
  distanceKm: number;
  pointsAwarded: number;
}
