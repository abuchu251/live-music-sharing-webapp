import type { Participant } from "./participant.js";
import type { PlaybackState, PlaybackCommand } from "./playback.js";
import type { Room, QueueItem } from "./room.js";
import type { ChatMessage, ChatReplyReference } from "./chat.js";

// ─── Socket.IO Event Type Maps ────────────────────────────

/**
 * Events sent from the client to the server.
 */
export interface ClientToServerEvents {
  // Room events
  "room:join": (
    data: { roomId: string; username: string; avatar?: string; participantId?: string },
    callback: (response: {
      ok: boolean;
      room?: Room;
      participantId?: string;
      messages?: ChatMessage[];
      chatHistory?: ChatMessage[];
      error?: string;
    }) => void
  ) => void;
  "room:leave": (data?: { roomId?: string; participantId?: string }) => void;
  "room:close": (
    callback: (response: { ok: boolean; error?: string }) => void
  ) => void;
  "room:set-role": (
    data: { targetParticipantId: string; role: "COHOST" | "LISTENER" },
    callback: (response: { ok: boolean; error?: string }) => void
  ) => void;
  "room:request-cohost": (
    callback?: (response: { ok: boolean; error?: string }) => void
  ) => void;

  // Playback events (host only)
  "playback:command": (
    command: PlaybackCommand,
    callback: (response: { ok: boolean; error?: string }) => void
  ) => void;
  "playback:queue-ended": (data: { ended: boolean }) => void;

  // Queue events
  "queue:add": (
    data: { videoId: string; title?: string; duration?: number },
    callback: (response: { ok: boolean; queueItem?: QueueItem; error?: string }) => void
  ) => void;
  "queue:add-batch": (
    data: { items: Array<{ videoId: string; title?: string; duration?: number }> },
    callback: (response: { ok: boolean; addedCount?: number; error?: string }) => void
  ) => void;
  "queue:remove": (
    data: { queueItemId: string },
    callback: (response: { ok: boolean; error?: string }) => void
  ) => void;
  "queue:reorder": (
    data: { queueItemIds: string[] },
    callback: (response: { ok: boolean; error?: string }) => void
  ) => void;
  "queue:update-duration": (data: { videoId: string; duration: number }) => void;

  // Chat events
  "chat:send": (
    data: { content: string; replyTo?: ChatReplyReference },
    callback: (response: { ok: boolean; message?: ChatMessage; error?: string }) => void
  ) => void;

  // Clock synchronization
  "sync:time": (
    clientSendTime: number,
    callback: (response: { serverTime: number }) => void
  ) => void;
}

/**
 * Events sent from the server to the client.
 */
export interface ServerToClientEvents {
  // Room events
  "room:participant-joined": (participant: Participant) => void;
  "room:participant-left": (data: { participantId: string }) => void;
  "room:participant-updated": (participant: Participant) => void;
  "room:cohost-requested": (data: {
    requesterId: string;
    requesterUsername: string;
    requesterAvatar: string;
  }) => void;
  "room:status-changed": (data: { status: Room["status"] }) => void;
  "room:closed": (data: { reason: string }) => void;

  // Playback events
  "playback:state-update": (state: PlaybackState) => void;
  "playback:queue-ended": (data: { ended: boolean }) => void;

  // Queue events
  "queue:updated": (queue: QueueItem[]) => void;

  // Chat events
  "chat:message": (message: ChatMessage) => void;

  // Error events
  "error": (data: { message: string; code?: string }) => void;
}

/**
 * Inter-server events (for horizontal scaling with Redis adapter).
 */
export interface InterServerEvents {
  ping: () => void;
}

/**
 * Data attached to each socket.
 */
export interface SocketData {
  participantId: string;
  username: string;
  avatar: string;
  roomId: string;
  role: Participant["role"];
}
