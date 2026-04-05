import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { 
  MessageCircle, 
  Send, 
  Users, 
  Smile,
  ArrowLeft,
  Trash2,
  AlertCircle
} from 'lucide-react';

function DriverCommunity() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const [onlineDrivers, setOnlineDrivers] = useState([]);
  const [typingDrivers, setTypingDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Get current driver info
  const driverId = localStorage.getItem('userId');
  const driverName = localStorage.getItem('userName');
  const userRole = localStorage.getItem('userRole');

  // Check authentication - DRIVERS ONLY
  useEffect(() => {
    if (userRole !== 'driver') {
      if (userRole === 'admin') {
        alert('This is the driver community space. Admins can monitor from the dashboard.');
        navigate('/dashboard');
      } else {
        alert('Access denied! This page is for registered drivers only.');
        navigate('/login');
      }
    }
  }, [userRole, navigate]);

  // Initialize Socket.IO connection
  useEffect(() => {
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    // Join driver chat room
    newSocket.emit('joinDriverChat', {
      id: driverId,
      name: driverName
    });

    // Listen for new messages
    newSocket.on('newMessage', (message) => {
      setMessages(prev => [...prev, message]);
      scrollToBottom();
    });

    // Listen for driver joined
    newSocket.on('driverJoined', (data) => {
      setOnlineDrivers(prev => [...prev, data]);
    });

    // Listen for driver left
    newSocket.on('driverLeft', (data) => {
      setOnlineDrivers(prev => prev.filter(d => d.driverId !== data.driverId));
    });

    // Listen for typing indicators
    newSocket.on('driverTyping', (data) => {
      if (data.driverId !== parseInt(driverId)) {
        setTypingDrivers(prev => {
          if (!prev.find(d => d.driverId === data.driverId)) {
            return [...prev, data];
          }
          return prev;
        });
      }
    });

    newSocket.on('driverStopTyping', (data) => {
      setTypingDrivers(prev => prev.filter(d => d.driverId !== data.driverId));
    });

    // Listen for announcements
    newSocket.on('announcement', (data) => {
      alert(`📢 Announcement: ${data.subject}\n\n${data.message}`);
    });

    // Listen for message deleted
    newSocket.on('messageDeleted', (data) => {
      setMessages(prev => prev.filter(m => m.id !== data.messageId));
    });

    return () => {
      newSocket.disconnect();
    };
  }, [driverId, driverName]);

  // Fetch existing messages
  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/chat/messages');
      const data = await response.json();
      
      if (data.success) {
        setMessages(data.messages);
        setTimeout(scrollToBottom, 100);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    
    if (!newMessage.trim() || !socket) return;

    socket.emit('sendMessage', {
      driverId: parseInt(driverId),
      driverName,
      message: newMessage.trim()
    });

    setNewMessage('');
    handleStopTyping();
  };

  const handleTyping = () => {
    if (socket) {
      socket.emit('typing', {
        driverId: parseInt(driverId),
        driverName
      });

      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Set new timeout to stop typing
      typingTimeoutRef.current = setTimeout(() => {
        handleStopTyping();
      }, 2000);
    }
  };

  const handleStopTyping = () => {
    if (socket) {
      socket.emit('stopTyping', {
        driverId: parseInt(driverId)
      });
    }
  };

  const handleReaction = async (messageId, reaction) => {
    try {
      await fetch('http://localhost:5000/api/chat/reaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messageId,
          driverId: parseInt(driverId),
          reaction
        })
      });

      // Update local state
      setMessages(prev => prev.map(msg => {
        if (msg.id === messageId) {
          const reactions = { ...msg.reactions };
          if (!reactions[reaction]) {
            reactions[reaction] = [];
          }
          
          const driverIdNum = parseInt(driverId);
          if (reactions[reaction].includes(driverIdNum)) {
            reactions[reaction] = reactions[reaction].filter(id => id !== driverIdNum);
            if (reactions[reaction].length === 0) {
              delete reactions[reaction];
            }
          } else {
            reactions[reaction].push(driverIdNum);
          }
          
          return { ...msg, reactions };
        }
        return msg;
      }));
    } catch (error) {
      console.error('Error adding reaction:', error);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('Delete this message?')) return;

    try {
      await fetch(`http://localhost:5000/api/chat/message/${messageId}`, {
        method: 'DELETE'
      });
    } catch (error) {
      console.error('Error deleting message:', error);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const reactions = ['👍', '❤️', '😂', '🎉', '🚗'];

  return (
    <div className="driver-community-page">
      <div className="chat-container">
        {/* Header */}
        <div className="chat-header">
          <button 
            onClick={() => navigate('/driver-portal')} 
            className="back-button"
            style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <ArrowLeft size={20} />
            Back
          </button>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <MessageCircle size={24} />
              Driver Community
            </h2>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem', opacity: 0.9 }}>
              {onlineDrivers.length} drivers online
            </p>
          </div>
          <div style={{ width: '80px' }}></div>
        </div>

        {/* Messages Area */}
        <div className="messages-area">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
              <MessageCircle size={48} style={{ opacity: 0.3 }} />
              <p>Loading messages...</p>
            </div>
          ) : messages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
              <MessageCircle size={48} style={{ opacity: 0.3 }} />
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isOwnMessage = msg.driver_id === parseInt(driverId);
              const isAnnouncement = msg.message_type === 'announcement';
              
              return (
                <div 
                  key={msg.id} 
                  className={`message ${isOwnMessage ? 'own-message' : ''} ${isAnnouncement ? 'announcement' : ''}`}
                >
                  {!isOwnMessage && !isAnnouncement && (
                    <div className="message-avatar">
                      <Users size={20} />
                    </div>
                  )}
                  
                  <div className="message-content">
                    {!isOwnMessage && !isAnnouncement && (
                      <div className="message-sender">{msg.driver_name}</div>
                    )}
                    
                    <div className="message-bubble">
                      {msg.message}
                      
                      {userRole === 'admin' && !isAnnouncement && (
                        <button
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="delete-message-btn"
                          style={{
                            position: 'absolute',
                            top: '5px',
                            right: '5px',
                            background: '#fc8181',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '4px',
                            cursor: 'pointer',
                            opacity: 0.7
                          }}
                        >
                          <Trash2 size={14} color="white" />
                        </button>
                      )}
                    </div>
                    
                    <div className="message-footer">
                      <span className="message-time">{formatTime(msg.created_at)}</span>
                      
                      {!isAnnouncement && (
                        <div className="message-reactions">
                          {reactions.map(reaction => {
                            const count = msg.reactions?.[reaction]?.length || 0;
                            const hasReacted = msg.reactions?.[reaction]?.includes(parseInt(driverId));
                            
                            return (
                              <button
                                key={reaction}
                                onClick={() => handleReaction(msg.id, reaction)}
                                className={`reaction-btn ${hasReacted ? 'active' : ''}`}
                                title={`React with ${reaction}`}
                              >
                                {reaction}
                                {count > 0 && <span className="reaction-count">{count}</span>}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          
          {/* Typing indicators */}
          {typingDrivers.length > 0 && (
            <div className="typing-indicator">
              <Users size={16} />
              <span>
                {typingDrivers.map(d => d.driverName).join(', ')} {typingDrivers.length === 1 ? 'is' : 'are'} typing...
              </span>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <form className="message-input-form" onSubmit={handleSendMessage}>
          <input
            type="text"
            value={newMessage}
            onChange={(e) => {
              setNewMessage(e.target.value);
              handleTyping();
            }}
            placeholder="Type your message..."
            className="message-input"
          />
          <button 
            type="submit" 
            className="send-button"
            disabled={!newMessage.trim()}
          >
            <Send size={20} />
          </button>
        </form>

        {/* Info Banner */}
        <div className="chat-info-banner">
          <AlertCircle size={16} />
          <span>Be respectful and professional. Admins monitor this chat.</span>
        </div>
      </div>

      <style jsx>{`
        .driver-community-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 2rem;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .chat-container {
          width: 100%;
          max-width: 900px;
          height: 85vh;
          background: white;
          border-radius: 16px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .chat-header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .messages-area {
          flex: 1;
          overflow-y: auto;
          padding: 1.5rem;
          background: #f8f9fa;
        }

        .message {
          display: flex;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
          animation: slideIn 0.3s ease;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .message.own-message {
          flex-direction: row-reverse;
        }

        .message.announcement {
          justify-content: center;
        }

        .message.announcement .message-content {
          max-width: 80%;
        }

        .message.announcement .message-bubble {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          text-align: center;
          font-weight: 500;
        }

        .message-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          flex-shrink: 0;
        }

        .message-content {
          flex: 1;
          max-width: 70%;
        }

        .message-sender {
          font-size: 0.85rem;
          font-weight: 600;
          color: #667eea;
          margin-bottom: 0.25rem;
        }

        .message-bubble {
          background: white;
          padding: 0.75rem 1rem;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          word-wrap: break-word;
          position: relative;
        }

        .own-message .message-bubble {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }

        .message-footer {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-top: 0.5rem;
        }

        .message-time {
          font-size: 0.75rem;
          color: #999;
        }

        .message-reactions {
          display: flex;
          gap: 0.25rem;
          flex-wrap: wrap;
        }

        .reaction-btn {
          background: #f0f0f0;
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          padding: 0.25rem 0.5rem;
          cursor: pointer;
          font-size: 0.9rem;
          display: flex;
          align-items: center;
          gap: 0.25rem;
          transition: all 0.2s;
        }

        .reaction-btn:hover {
          background: #e0e0e0;
          transform: scale(1.1);
        }

        .reaction-btn.active {
          background: #667eea;
          border-color: #667eea;
          color: white;
        }

        .reaction-count {
          font-size: 0.75rem;
          font-weight: 600;
        }

        .typing-indicator {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: white;
          border-radius: 20px;
          width: fit-content;
          font-size: 0.85rem;
          color: #666;
          font-style: italic;
        }

        .message-input-form {
          display: flex;
          gap: 0.75rem;
          padding: 1rem;
          background: white;
          border-top: 1px solid #e0e0e0;
        }

        .message-input {
          flex: 1;
          padding: 0.75rem 1rem;
          border: 2px solid #e0e0e0;
          border-radius: 24px;
          font-size: 1rem;
          outline: none;
          transition: border-color 0.2s;
        }

        .message-input:focus {
          border-color: #667eea;
        }

        .send-button {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 50%;
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 0.2s;
        }

        .send-button:hover:not(:disabled) {
          transform: scale(1.1);
        }

        .send-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .chat-info-banner {
          background: #fff3cd;
          border-top: 2px solid #ffc107;
          padding: 0.75rem 1rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.85rem;
          color: #856404;
        }
      `}</style>
    </div>
  );
}

export default DriverCommunity;
