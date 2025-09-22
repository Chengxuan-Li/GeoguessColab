import { Server, Socket } from 'socket.io';
import { SocketEvents } from '@geoguesscolab/shared';
import { SessionService } from '../services/SessionService';
import { GameService } from '../services/GameService';
import { verifyAdminPassword } from '../middleware/auth';

const sessionService = new SessionService();
const gameService = new GameService();

// Store connected users
const connectedUsers = new Map<string, {
  socketId: string;
  userId: string;
  role: 'admin' | 'contender';
  sessionId?: string;
  nickname?: string;
}>();

export function setupSocketHandlers(io: Server, socket: Socket) {
  console.log(`Setting up handlers for socket: ${socket.id}`);

  // Handle session state request
  socket.on('session:request', async (data: SocketEvents['session:request']) => {
    try {
      const sessionState = await sessionService.getSessionByKey(data.key);
      
      if (!sessionState) {
        socket.emit('error', { message: 'Session not found' });
        return;
      }
      
      // Send current session state
      socket.emit('session:state', { sessionSnapshot: sessionState });
      
      console.log(`Session state requested for: ${data.key}`);
    } catch (error) {
      console.error('Error getting session state:', error);
      socket.emit('error', { message: error instanceof Error ? error.message : 'Failed to get session state' });
    }
  });

  // Handle session join (contender)
  socket.on('session:join', async (data: SocketEvents['session:join']) => {
    try {
      console.log(`Session join attempt: ${data.key} by ${data.nickname}`);
      
      const contender = await sessionService.joinSession(data.key, data.nickname);
      
      // Store user info
      connectedUsers.set(socket.id, {
        socketId: socket.id,
        userId: contender.id,
        role: 'contender',
        sessionId: contender.sessionId,
        nickname: contender.nickname,
      });

      // Join socket room for the session
      socket.join(data.key);
      
      // Update contender connection status
      await sessionService.updateContenderConnection(contender.id, true);

      // Get updated session state
      const sessionState = await sessionService.getSessionByKey(data.key);
      
      // Send session state to the joining user
      socket.emit('session:state', { sessionSnapshot: sessionState });
      
      // Broadcast lobby update to all users in the session
      io.to(data.key).emit('lobby:update', { contenders: sessionState?.contenders || [] });
      
      console.log(`User ${data.nickname} joined session ${data.key}`);
    } catch (error) {
      console.error('Error joining session:', error);
      socket.emit('error', { message: error instanceof Error ? error.message : 'Failed to join session' });
    }
  });

  // Handle admin login
  socket.on('admin:login', async (data: SocketEvents['admin:login']) => {
    try {
      const isValid = await verifyAdminPassword(data.adminPassword);
      
      if (!isValid) {
        socket.emit('error', { message: 'Invalid admin password' });
        return;
      }

      // Store admin info
      connectedUsers.set(socket.id, {
        socketId: socket.id,
        userId: 'admin',
        role: 'admin',
      });

      socket.emit('admin:authenticated', { success: true });
      console.log(`Admin authenticated: ${socket.id}`);
    } catch (error) {
      console.error('Admin login error:', error);
      socket.emit('error', { message: 'Admin authentication failed' });
    }
  });

  // Handle admin get current session
  socket.on('admin:getCurrentSession', async () => {
    try {
      // Check if user is authenticated via Socket.IO
      let user = connectedUsers.get(socket.id);
      
      // If not authenticated via Socket.IO, require explicit admin login
      if (!user || user.role !== 'admin') {
        socket.emit('error', { message: 'Admin authentication required. Please login first.' });
        return;
      }

      // If admin has a current session, return it
      if (user.sessionId) {
        const sessionState = await sessionService.getSessionById(user.sessionId);
        if (sessionState) {
          socket.emit('session:state', { sessionSnapshot: sessionState });
          return;
        }
      }
      
      // Try to find the most recent active session
      // This is a fallback for when the server restarts and loses in-memory state
      const recentSession = await sessionService.getMostRecentActiveSession();
      if (recentSession) {
        const sessionState = await sessionService.getSessionById(recentSession.id);
        if (sessionState) {
          // Update the user's session tracking with session ID
          user.sessionId = recentSession.id;
          connectedUsers.set(socket.id, user);
          socket.join(recentSession.key);
          
          socket.emit('session:state', { sessionSnapshot: sessionState });
          return;
        }
      }
      
      // If no session found, emit null to show the create session form
      socket.emit('session:state', { sessionSnapshot: null });
      
    } catch (error) {
      console.error('Error getting current session:', error);
      socket.emit('error', { message: error instanceof Error ? error.message : 'Failed to get current session' });
    }
  });

  // Handle admin session create new (always creates new session)
  socket.on('admin:session:createNew', async (data: SocketEvents['admin:session:createNew']) => {
    try {
      // Check if user is authenticated via Socket.IO
      let user = connectedUsers.get(socket.id);

      // If not authenticated via Socket.IO, require explicit admin login
      if (!user || user.role !== 'admin') {
        socket.emit('error', { message: 'Admin authentication required. Please login first.' });
        return;
      }

      // Always create a new session (don't join existing ones)
      const session = await sessionService.createNewSession(data.key);
      
      // Join socket room for the session
      socket.join(session.key);
      
      // Update user info with session ID (not key)
      user.sessionId = session.id;
      connectedUsers.set(socket.id, user);

      // Get session state
      const sessionState = await sessionService.getSessionByKey(session.key);
      
      // Send session state to admin
      socket.emit('session:state', { sessionSnapshot: sessionState });
      
      console.log(`Admin created new session: ${session.key}`);
    } catch (error) {
      console.error('Error creating new session:', error);
      socket.emit('error', { message: error instanceof Error ? error.message : 'Failed to create new session' });
    }
  });

  // Handle admin session create/join
  socket.on('admin:session:createOrJoin', async (data: SocketEvents['admin:session:createOrJoin']) => {
    try {
      // Check if user is authenticated via Socket.IO
      let user = connectedUsers.get(socket.id);
      
      // If not authenticated via Socket.IO, check REST API authentication
      if (!user || user.role !== 'admin') {
        // For now, allow admin actions if they have a valid session cookie
        // This is a simplified approach - in production you'd want more robust auth
        const sessionCookie = socket.handshake.headers.cookie;
        if (!sessionCookie || !sessionCookie.includes('connect.sid')) {
          socket.emit('error', { message: 'Admin authentication required' });
          return;
        }
        
        // Create a temporary admin user for this socket
        user = {
          socketId: socket.id,
          userId: 'admin',
          role: 'admin',
        };
        connectedUsers.set(socket.id, user);
      }

      const session = await sessionService.createOrJoinSession(data.key);
      
      // Join socket room for the session
      socket.join(session.key);
      
      // Update user info with session ID (not key)
      user.sessionId = session.id;
      connectedUsers.set(socket.id, user);

      // Get session state
      const sessionState = await sessionService.getSessionByKey(session.key);
      
      // Send session state to admin
      socket.emit('session:state', { sessionSnapshot: sessionState });
      
      console.log(`Admin created/joined session: ${session.key}`);
    } catch (error) {
      console.error('Error creating/joining session:', error);
      socket.emit('error', { message: error instanceof Error ? error.message : 'Failed to create/join session' });
    }
  });

  // Handle admin settings update
  socket.on('admin:settings:update', async (data: SocketEvents['admin:settings:update']) => {
    try {
      let user = connectedUsers.get(socket.id);
      
      // If not authenticated via Socket.IO, require explicit admin login
      if (!user || user.role !== 'admin') {
        socket.emit('error', { message: 'Admin authentication required. Please login first.' });
        return;
      }

      if (!user.sessionId) {
        socket.emit('error', { message: 'Admin session required' });
        return;
      }

      // Get session from user's session ID
      const sessionState = await sessionService.getSessionById(user.sessionId);
      if (!sessionState) {
        socket.emit('error', { message: 'Session not found' });
        return;
      }

      const updatedSession = await sessionService.updateSessionSettings(sessionState.session.key, data.settings);
      
      // Get updated session state
      const updatedSessionState = await sessionService.getSessionById(user.sessionId);
      
      // Broadcast updated session state to all users in the session
      io.to(sessionState.session.key).emit('session:state', { sessionSnapshot: updatedSessionState });
      
      console.log(`Settings updated for session: ${sessionState.session.key}`);
    } catch (error) {
      console.error('Error updating settings:', error);
      socket.emit('error', { message: error instanceof Error ? error.message : 'Failed to update settings' });
    }
  });

  // Handle round start
  socket.on('admin:round:start', async (data: SocketEvents['admin:round:start']) => {
    try {
      let user = connectedUsers.get(socket.id);

      // If not authenticated via Socket.IO, require explicit admin login
      if (!user || user.role !== 'admin') {
        socket.emit('error', { message: 'Admin authentication required. Please login first.' });
        return;
      }

      if (!user.sessionId) {
        socket.emit('error', { message: 'Admin session required' });
        return;
      }

      const result = await gameService.startRound(user.sessionId);
      
      // Get updated session state and broadcast to admin dashboard
      const updatedSessionState = await sessionService.getSessionById(user.sessionId);
      socket.emit('session:state', { sessionSnapshot: updatedSessionState });
      
      // Broadcast round start to all users in the session
      io.to(result.sessionKey).emit('round:begin', {
        roundIndex: result.roundIndex,
        total: result.totalRounds,
        imageUrl: result.imageUrl,
        timeRemainingSec: result.durationSec,
      });

      // Start countdown timer
      gameService.startRoundTimer(result.sessionKey, result.durationSec, (timeRemaining: number) => {
        io.to(result.sessionKey).emit('round:tick', { timeRemainingSec: timeRemaining });
        
        if (timeRemaining <= 0) {
          endRound(result.sessionKey);
        }
      });
      
      console.log(`Round started for session: ${result.sessionKey}`);
    } catch (error) {
      console.error('Error starting round:', error);
      socket.emit('error', { message: error instanceof Error ? error.message : 'Failed to start round' });
    }
  });

  // Handle force end round
  socket.on('admin:round:forceEnd', async (data: SocketEvents['admin:round:forceEnd']) => {
    try {
      let user = connectedUsers.get(socket.id);
      
      // If not authenticated via Socket.IO, require explicit admin login
      if (!user || user.role !== 'admin') {
        socket.emit('error', { message: 'Admin authentication required. Please login first.' });
        return;
      }

      if (!user.sessionId) {
        socket.emit('error', { message: 'Admin session required' });
        return;
      }

      await endRound(user.sessionId);
      
      console.log(`Round force ended for session: ${user.sessionId}`);
    } catch (error) {
      console.error('Error force ending round:', error);
      socket.emit('error', { message: error instanceof Error ? error.message : 'Failed to force end round' });
    }
  });

  // Handle guess submission
  socket.on('guess:submit', async (data: SocketEvents['guess:submit']) => {
    try {
      const user = connectedUsers.get(socket.id);
      if (!user || user.role !== 'contender' || !user.sessionId) {
        socket.emit('error', { message: 'Contender session required' });
        return;
      }

      const result = await gameService.submitGuess(user.sessionId, user.userId, data.lat, data.lng);
      
      if (!result.success) {
        socket.emit('error', { message: result.message });
        return;
      }

      // Emit guess received confirmation
      socket.emit('guess:received', { 
        success: true,
        timeRemaining: result.timeRemaining,
      });
      
      console.log(`Guess submitted by ${user.nickname} in session ${user.sessionId}`);
    } catch (error) {
      console.error('Error submitting guess:', error);
      socket.emit('error', { message: error instanceof Error ? error.message : 'Failed to submit guess' });
    }
  });

  // Handle disconnect
  socket.on('disconnect', async () => {
    try {
      const user = connectedUsers.get(socket.id);
      if (user && user.role === 'contender' && user.sessionId) {
        // Update contender connection status
        await sessionService.updateContenderConnection(user.userId, false);
        
        // Get updated session state
        const sessionState = await sessionService.getSessionByKey(user.sessionId);
        
        // Broadcast lobby update to remaining users
        io.to(user.sessionId).emit('lobby:update', { contenders: sessionState?.contenders || [] });
        
        console.log(`User ${user.nickname} disconnected from session ${user.sessionId}`);
      }
      
      connectedUsers.delete(socket.id);
    } catch (error) {
      console.error('Error handling disconnect:', error);
    }
  });

  // Helper function to end a round
  async function endRound(sessionKey: string) {
    try {
      const result = await gameService.endRound(sessionKey);
      
      // Broadcast round lock
      io.to(sessionKey).emit('round:locked');
      
      // Broadcast round reveal
      io.to(sessionKey).emit('round:reveal', { roundResult: result });
      
      // Update leaderboard
      const leaderboard = await sessionService.getLeaderboard(sessionKey);
      io.to(sessionKey).emit('leaderboard:update', { standings: leaderboard });
      
      // Get updated session state
      const sessionState = await sessionService.getSessionByKey(sessionKey);
      io.to(sessionKey).emit('session:state', { sessionSnapshot: sessionState });
      
      console.log(`Round ended for session: ${sessionKey}`);
    } catch (error) {
      console.error('Error ending round:', error);
    }
  }
}
