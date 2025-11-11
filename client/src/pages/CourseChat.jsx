import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

/**
 * Course Chat Page Component
 * Real-time chat interface for course discussions
 */
export default function CourseChat() {
  const { courseId } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const loadMessages = async () => {
    try {
      const res = await api.get(`/chat/${courseId}`);
      setMessages(res.data.messages || []);
    } catch (err) {
      console.error('Failed to load messages:', err);
    }
  };

  useEffect(() => {
    loadMessages();
    // Auto-scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [courseId, messages.length]);

  const handleSend = async () => {
    if (!input.trim() || sending) return;

    try {
      setSending(true);
      await api.post(`/chat/${courseId}`, { content: input.trim() });
      setInput('');
      await loadMessages();
    } catch (err) {
      console.error('Failed to send message:', err);
      alert('Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Course Chat</h1>
        <p className="text-gray-600">Discuss with your classmates and instructor</p>
      </div>

      <div className="card h-[70vh] flex flex-col">
        <div className="card-body flex-1 overflow-y-auto space-y-4">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-500">No messages yet. Start the conversation!</p>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <div key={message._id} className="flex items-start gap-3">
                  <div className="rounded-full bg-primary text-white w-10 h-10 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {message.sender?.name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-gray-900">
                        {message.sender?.name || 'Unknown'}
                      </span>
                      <span className="text-xs text-gray-500 capitalize">
                        ({message.sender?.role || 'user'})
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(message.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="text-sm text-gray-700 whitespace-pre-wrap break-words">
                      {message.content}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <input
          className="input flex-1"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message..."
          disabled={sending}
        />
        <button 
          className="btn" 
          onClick={handleSend}
          disabled={sending || !input.trim()}
        >
          {sending ? 'Sending...' : 'Send'}
        </button>
      </div>
    </div>
  );
}


