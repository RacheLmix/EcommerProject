import React, { useState, useEffect, useRef } from 'react';
import './ChatMessage.css';
import Api from '../../api/Api';
import { useAuth } from '../../context/AuthContext';
import echo from '../../utils/echo';

const ChatMessage = () => {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [loading, setLoading] = useState(false);
    const [conversationId, setConversationId] = useState(null);
    const messagesContainerRef = useRef(null);
    const loadMoreRef = useRef(null);

    // Fetch initial messages
    useEffect(() => {
        if (isOpen && user) {
            setMessages([]);
            setPage(1);
            fetchMessages(1);
        }
    }, [isOpen, user]);

    // Handle Realtime messages
    useEffect(() => {
        if (conversationId) {
            const channel = echo.private(`chat.${conversationId}`)
                .listen('MessageSentEvent', (e) => {
                    setMessages(prev => {
                        if (prev.find(m => m.id === e.id)) return prev;
                        // Prepend for column-reverse (bottom)
                        return [e, ...prev];
                    });
                });

            return () => {
                echo.leave(`chat.${conversationId}`);
            };
        }
    }, [conversationId]);

    const fetchMessages = async (pageNum = 1, append = false) => {
        try {
            if (append) {
                setLoadingMore(true);
            } else {
                setLoading(true);
            }
            const res = await Api.get(`/client/chat/messages?page=${pageNum}`);
            if (append) {
                // Prepend older history at the END of array for column-reverse
                setMessages(prev => [...prev, ...(res.data.data || [])]);
            } else {
                setMessages(res.data.data || []);
            }
            setConversationId(res.data.conversation_id);
            setHasMore(res.data.current_page < res.data.last_page);
            setPage(res.data.current_page);
            setLoadingMore(false);
            setLoading(false);

            if (res.data.conversation_id && !append) {
                await Api.put(`/client/chat/read/${res.data.conversation_id}`);
            }
        } catch (error) {
            console.error("Failed to fetch messages:", error);
            setLoadingMore(false);
            setLoading(false);
        }
    };

    // Observer for "Load More" (Facebook style)
    useEffect(() => {
        if (!hasMore || loadingMore || !isOpen || !messagesContainerRef.current) return;

        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                fetchMessages(page + 1, true);
            }
        }, { threshold: 0.1, root: messagesContainerRef.current });

        if (loadMoreRef.current) observer.observe(loadMoreRef.current);

        return () => observer.disconnect();
    }, [hasMore, loadingMore, isOpen, page, messagesContainerRef.current]);


    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const messageContent = newMessage;
        setNewMessage('');

        try {
            const res = await Api.post('/client/chat/send', {
                message: messageContent,
                conversation_id: conversationId
            });

            const sentMsg = res.data.message;
            setMessages(prev => {
                if (prev.find(m => m.id === sentMsg.id)) return prev;
                // Prepend for column-reverse (bottom)
                return [sentMsg, ...prev];
            });
            setConversationId(res.data.conversation_id);
        } catch (error) {
            console.error("Failed to send message:", error);
        }
    };

    if (!user) return null; // Only logged in users can chat

    return (
        <div className="chat-message-container">
            {/* Chat Icon Trigger */}
            <div className="chat-icon-trigger" onClick={() => setIsOpen(!isOpen)}>
                {isOpen ? (
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" />
                    </svg>
                ) : (
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                )}
                {/* notification dot could go here */}
            </div>

            {/* Chat Window */}
            {isOpen && (
                <div className="chat-window">
                    <div className="chat-header">
                        <h3><span className="dot"></span> Hỗ trợ trực tuyến</h3>
                        <button style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setIsOpen(false)}>×</button>
                    </div>

                    <div className="chat-messages-list" ref={messagesContainerRef}>
                        {loading && (
                            <div style={{ textAlign: 'center', padding: '20px', opacity: 0.5 }}>
                                <div className="animate-spin text-xl">↻</div>
                                <p style={{ fontSize: '0.7rem' }}>Đang tải...</p>
                            </div>
                        )}
                        {!loading && messages.length === 0 && (
                            <div style={{ textAlign: 'center', marginTop: '2rem', opacity: 0.5 }}>
                                <p style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Chào bạn! Nhân viên đang sẵn sàng hỗ trợ bạn.</p>
                            </div>
                        )}
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`message-item ${msg.sender_id === user.id ? 'sent' : 'received'}`}>
                                {msg.message}
                                <span className="message-time">
                                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        ))}

                        {/* Sentinel for loading MORE messages (OLDER) - Visually at TOP */}
                        {hasMore && (
                            <div ref={loadMoreRef} style={{ textAlign: 'center', padding: '10px', opacity: 0.5, fontSize: '0.7rem' }}>
                                {loadingMore ? "Đang tải thêm..." : "Cuộn lên để xem thêm"}
                            </div>
                        )}
                    </div>

                    <form className="chat-input-area" onSubmit={handleSendMessage}>
                        <input
                            type="text"
                            className="chat-input"
                            placeholder="Nhập tin nhắn..."
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                        />
                        <button type="submit" className="chat-send-btn">
                            <svg
                                viewBox="0 0 24 24"
                                width="20"
                                height="20"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <line x1="22" y1="2" x2="11" y2="13"></line>
                                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                            </svg>
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};

export default ChatMessage;
