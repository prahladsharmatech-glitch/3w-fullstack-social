const STORAGE_PREFIX = '3w_social_chat_';
const STORAGE_VERSION = 1;

export const DEMO_CONTACTS = [
  {
    id: 'demo-rejoice',
    fullName: 'Rejoice Okorie',
    username: 'okoriesqld',
    avatar: '',
    online: true,
    bio: 'UI/UX Designer & React developer',
    isDemo: true,
  },
  {
    id: 'demo-willie',
    fullName: 'Willie Sali',
    username: 'salirixq',
    avatar: '',
    online: true,
    bio: 'Full Stack Engineer · Node.js & MongoDB',
    isDemo: true,
  },
  {
    id: 'demo-shreya',
    fullName: 'Shreya Rai',
    username: 'raisxgi',
    avatar: '',
    online: false,
    bio: 'Frontend Architect & Motion UI enthusiast',
    isDemo: true,
  },
  {
    id: 'demo-sravani',
    fullName: 'Sravani Kakunuri',
    username: 'k4jou',
    avatar: '',
    online: true,
    bio: 'Building full-stack apps with MERN',
    isDemo: true,
  },
  {
    id: 'demo-khukurani',
    fullName: 'Khukurani Sen',
    username: 'senqg3h',
    avatar: '',
    online: false,
    bio: 'JavaScript developer · Open source',
    isDemo: true,
  },
];

function minutesAgoIso(minutes) {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

export function createStarterChatState() {
  return {
    version: STORAGE_VERSION,
    activeConversationId: 'conv-rejoice',
    conversations: [
      {
        id: 'conv-rejoice',
        participant: DEMO_CONTACTS[0],
        unreadCount: 2,
        isDemo: true,
        updatedAt: minutesAgoIso(8),
        messages: [
          {
            id: 'msg-r-1',
            senderId: 'demo-rejoice',
            text: 'Hey! Just checked out the new 3W Social UI prototype.',
            timestamp: minutesAgoIso(45),
            status: 'read',
          },
          {
            id: 'msg-r-2',
            senderId: 'me',
            text: 'Thanks Rejoice! Keeping it super clean with Material UI and smooth motion.',
            timestamp: minutesAgoIso(42),
            status: 'read',
          },
          {
            id: 'msg-r-3',
            senderId: 'demo-rejoice',
            text: 'The double-click heart animation feels really responsive too!',
            timestamp: minutesAgoIso(12),
            status: 'read',
          },
          {
            id: 'msg-r-4',
            senderId: 'demo-rejoice',
            text: 'Let me know when you deploy the full-stack build so we can test it together.',
            timestamp: minutesAgoIso(8),
            status: 'delivered',
          },
        ],
      },
      {
        id: 'conv-willie',
        participant: DEMO_CONTACTS[1],
        unreadCount: 1,
        isDemo: true,
        updatedAt: minutesAgoIso(95),
        messages: [
          {
            id: 'msg-w-1',
            senderId: 'demo-willie',
            text: 'Are we still sticking to the two MongoDB collections rule (users & posts)?',
            timestamp: minutesAgoIso(110),
            status: 'read',
          },
          {
            id: 'msg-w-2',
            senderId: 'me',
            text: 'Yep! Likes and comments are embedded inside posts, and this chat module is frontend-only via localStorage.',
            timestamp: minutesAgoIso(100),
            status: 'read',
          },
          {
            id: 'msg-w-3',
            senderId: 'demo-willie',
            text: 'Awesome, super clean architecture.',
            timestamp: minutesAgoIso(95),
            status: 'delivered',
          },
        ],
      },
      {
        id: 'conv-shreya',
        participant: DEMO_CONTACTS[2],
        unreadCount: 0,
        isDemo: true,
        updatedAt: minutesAgoIso(60 * 26),
        messages: [
          {
            id: 'msg-s-1',
            senderId: 'demo-shreya',
            text: 'Shared a few spacing notes for the mobile bottom navigation bar.',
            timestamp: minutesAgoIso(60 * 27),
            status: 'read',
          },
          {
            id: 'msg-s-2',
            senderId: 'me',
            text: 'Got them! Safe-area insets are working smoothly now.',
            timestamp: minutesAgoIso(60 * 26),
            status: 'read',
          },
        ],
      },
    ],
  };
}

export function getChatStorageKey(userId) {
  const safeId = String(userId || 'guest').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${STORAGE_PREFIX}${safeId}`;
}

function isValidMessage(msg) {
  if (!msg || typeof msg !== 'object') return false;
  if (typeof msg.id !== 'string' || typeof msg.senderId !== 'string') return false;
  const hasText = typeof msg.text === 'string' && msg.text.length > 0;
  const hasImage = typeof msg.imageUrl === 'string' && msg.imageUrl.length > 0;
  return hasText || hasImage;
}

function isValidConversation(conv) {
  if (!conv || typeof conv !== 'object') return false;
  if (typeof conv.id !== 'string' || !conv.participant || typeof conv.participant !== 'object') {
    return false;
  }
  if (typeof conv.participant.id !== 'string' || typeof conv.participant.fullName !== 'string') {
    return false;
  }
  return Array.isArray(conv.messages);
}

export function loadChatState(userId) {
  if (!userId) return createStarterChatState();
  const key = getChatStorageKey(userId);
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      const initial = createStarterChatState();
      saveChatState(userId, initial);
      return initial;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.conversations)) {
      throw new Error('Malformed chat storage');
    }

    const sanitizedConversations = parsed.conversations
      .filter(isValidConversation)
      .map((conv) => ({
        ...conv,
        unreadCount: Math.max(0, Number(conv.unreadCount) || 0),
        updatedAt: conv.updatedAt || new Date().toISOString(),
        messages: conv.messages.filter(isValidMessage),
      }));

    if (sanitizedConversations.length === 0) {
      const initial = createStarterChatState();
      saveChatState(userId, initial);
      return initial;
    }

    const activeExists = sanitizedConversations.some(
      (c) => c.id === parsed.activeConversationId
    );

    return {
      version: STORAGE_VERSION,
      activeConversationId: activeExists
        ? parsed.activeConversationId
        : sanitizedConversations[0].id,
      conversations: sanitizedConversations,
    };
  } catch {
    const fallback = createStarterChatState();
    saveChatState(userId, fallback);
    return fallback;
  }
}

export function saveChatState(userId, state) {
  if (!userId || !state) return;
  const key = getChatStorageKey(userId);

  // Strip session-only blob URLs before persisting to localStorage
  const persistable = {
    version: STORAGE_VERSION,
    activeConversationId: state.activeConversationId || null,
    conversations: (state.conversations || []).map((conv) => ({
      ...conv,
      messages: (conv.messages || []).map((msg) => {
        if (msg.isSessionOnlyImage) {
          return {
            id: msg.id,
            senderId: msg.senderId,
            text: msg.text || '[Image attachment — session preview]',
            timestamp: msg.timestamp,
            status: msg.status || 'sent',
            wasImageAttachment: true,
          };
        }
        return msg;
      }),
    })),
  };

  try {
    window.localStorage.setItem(key, JSON.stringify(persistable));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
