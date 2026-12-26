import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './useAuth';
import { DEMO_CONTACTS, loadChatState, saveChatState } from '../utils/chatStorage';

function sortByRecent(conversations) {
  return [...conversations].sort(
    (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
  );
}

export function useChat() {
  const { user } = useAuth();
  const userId = String(user?.id || user?._id || '');

  const [state, setState] = useState(() => loadChatState(userId));
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const previousUserIdRef = useRef(userId);

  // Reload isolated chat state whenever the authenticated user changes
  useEffect(() => {
    if (previousUserIdRef.current !== userId) {
      previousUserIdRef.current = userId;
      setState(loadChatState(userId));
      setSearchQuery('');
      setMobileShowThread(false);
    }
  }, [userId]);

  // Persist to scoped localStorage key on every state change
  useEffect(() => {
    if (userId) {
      saveChatState(userId, state);
    }
  }, [userId, state]);

  const conversations = useMemo(
    () => sortByRecent(state.conversations),
    [state.conversations]
  );

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((conv) => {
      const nameMatch = conv.participant.fullName.toLowerCase().includes(q);
      const userMatch = conv.participant.username.toLowerCase().includes(q);
      const messageMatch = conv.messages.some((m) =>
        (m.text || '').toLowerCase().includes(q)
      );
      return nameMatch || userMatch || messageMatch;
    });
  }, [conversations, searchQuery]);

  const activeConversation = useMemo(
    () =>
      conversations.find((conv) => conv.id === state.activeConversationId) || null,
    [conversations, state.activeConversationId]
  );

  const totalUnreadCount = useMemo(
    () => conversations.reduce((sum, conv) => sum + (conv.unreadCount || 0), 0),
    [conversations]
  );

  const selectConversation = useCallback((conversationId) => {
    setState((prev) => ({
      ...prev,
      activeConversationId: conversationId,
      conversations: prev.conversations.map((conv) =>
        conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv
      ),
    }));
    setReplyingTo(null);
    setMobileShowThread(true);
  }, []);

  const closeMobileThread = useCallback(() => {
    setMobileShowThread(false);
  }, []);

  const sendMessage = useCallback(
    ({ text = '', imagePreviewUrl = '' }) => {
      const cleanText = text.trim();
      if (!cleanText && !imagePreviewUrl) return null;

      const targetId = state.activeConversationId;
      if (!targetId) return null;

      const now = new Date().toISOString();
      const newMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        senderId: 'me',
        text: cleanText,
        imageUrl: imagePreviewUrl || '',
        isSessionOnlyImage: Boolean(imagePreviewUrl),
        timestamp: now,
        status: 'sent',
        reactions: {},
        ...(replyingTo
          ? {
              replyTo: {
                id: replyingTo.id,
                senderName: replyingTo.senderName,
                text: replyingTo.text,
              },
            }
          : {}),
      };

      setState((prev) => ({
        ...prev,
        conversations: sortByRecent(
          prev.conversations.map((conv) =>
            conv.id === targetId
              ? {
                  ...conv,
                  updatedAt: now,
                  unreadCount: 0,
                  messages: [...conv.messages, newMessage],
                }
              : conv
          )
        ),
      }));

      setReplyingTo(null);
      return newMessage;
    },
    [state.activeConversationId, replyingTo]
  );

  const toggleReaction = useCallback(
    (messageId, emoji) => {
      const targetId = state.activeConversationId;
      if (!targetId || !messageId || !emoji) return;

      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((conv) => {
          if (conv.id !== targetId) return conv;
          return {
            ...conv,
            messages: conv.messages.map((msg) => {
              if (msg.id !== messageId) return msg;
              const current =
                msg.reactions && typeof msg.reactions === 'object'
                  ? { ...msg.reactions }
                  : {};
              const alreadyReacted = current[emoji] > 0;
              if (alreadyReacted) {
                delete current[emoji];
              } else {
                current[emoji] = 1;
              }
              return { ...msg, reactions: current };
            }),
          };
        }),
      }));
    },
    [state.activeConversationId]
  );

  const deleteMessage = useCallback(
    (messageId) => {
      const targetId = state.activeConversationId;
      if (!targetId || !messageId) return;

      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((conv) => {
          if (conv.id !== targetId) return conv;
          return {
            ...conv,
            messages: conv.messages.filter(
              (msg) => !(msg.id === messageId && msg.senderId === 'me')
            ),
          };
        }),
      }));
    },
    [state.activeConversationId]
  );

  const startConversation = useCallback((contact) => {
    if (!contact || !contact.id) return null;

    let targetId = '';
    setState((prev) => {
      const existing = prev.conversations.find(
        (conv) => conv.participant.id === contact.id
      );

      if (existing) {
        targetId = existing.id;
        return {
          ...prev,
          activeConversationId: existing.id,
          conversations: prev.conversations.map((conv) =>
            conv.id === existing.id ? { ...conv, unreadCount: 0 } : conv
          ),
        };
      }

      const newConvId = `conv-${contact.id}`;
      targetId = newConvId;
      const newConv = {
        id: newConvId,
        participant: contact,
        unreadCount: 0,
        isDemo: true,
        updatedAt: new Date().toISOString(),
        messages: [],
      };

      return {
        ...prev,
        activeConversationId: newConvId,
        conversations: [newConv, ...prev.conversations],
      };
    });

    setMobileShowThread(true);
    return targetId;
  }, []);

  return {
    conversations: filteredConversations,
    allConversations: conversations,
    activeConversation,
    activeConversationId: state.activeConversationId,
    totalUnreadCount,
    searchQuery,
    setSearchQuery,
    mobileShowThread,
    selectConversation,
    closeMobileThread,
    sendMessage,
    toggleReaction,
    deleteMessage,
    replyingTo,
    setReplyingTo,
    clearReply: () => setReplyingTo(null),
    startConversation,
    demoContacts: DEMO_CONTACTS,
  };
}
