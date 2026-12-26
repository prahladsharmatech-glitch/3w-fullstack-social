import { useState } from 'react';
import { Snackbar } from '@mui/material';
import ChatList from '../components/chat/ChatList';
import ChatWindow from '../components/chat/ChatWindow';
import NewChatDialog from '../components/chat/NewChatDialog';
import { useChat } from '../hooks/useChat';
import '../styles/Chat.css';

export default function Chat() {
  const {
    conversations,
    activeConversation,
    activeConversationId,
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
    clearReply,
    startConversation,
    demoContacts,
  } = useChat();

  const [newChatOpen, setNewChatOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const handleDemoAction = () => {
    setSnackbarMessage('Demo mode — this feature is not connected yet.');
  };

  return (
    <div className="chat-page-wrapper">
      <div
        className={`chat-shell${mobileShowThread ? ' chat-shell--thread-open' : ''}`}
      >
        <ChatList
          conversations={conversations}
          activeConversationId={activeConversationId}
          totalUnreadCount={totalUnreadCount}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectConversation={selectConversation}
          onOpenNewChat={() => setNewChatOpen(true)}
        />

        <ChatWindow
          conversation={activeConversation}
          onBack={closeMobileThread}
          onSendMessage={sendMessage}
          onToggleReaction={toggleReaction}
          onDeleteMessage={deleteMessage}
          replyingTo={replyingTo}
          onReply={setReplyingTo}
          onClearReply={clearReply}
          onDemoAction={handleDemoAction}
          onNotify={(msg) => setSnackbarMessage(msg)}
          onError={(msg) => setSnackbarMessage(msg)}
        />
      </div>

      <NewChatDialog
        open={newChatOpen}
        contacts={demoContacts}
        onClose={() => setNewChatOpen(false)}
        onSelectContact={startConversation}
      />

      <Snackbar
        open={Boolean(snackbarMessage)}
        autoHideDuration={2800}
        onClose={() => setSnackbarMessage('')}
        message={snackbarMessage}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </div>
  );
}
