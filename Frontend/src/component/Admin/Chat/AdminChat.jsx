import React, { useState, useEffect, useRef } from 'react';
import Api from '../../../api/Api';
import echo from '../../../utils/echo';
import './../../../style/admincss/chat/admin-chat.css';

const AdminChat = () => {
    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [convPage, setConvPage] = useState(1);
    const [hasMoreConvs, setHasMoreConvs] = useState(false);
    const [loading, setLoading] = useState(true);
    const [loadingMoreConvs, setLoadingMoreConvs] = useState(false);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [loadingMoreMessages, setLoadingMoreMessages] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const messagesContainerRef = useRef(null);
    const loadMoreRef = useRef(null);

    useEffect(() => {
        fetchConversations();
        document.title = "Quản lý tin nhắn";
    }, []);

    useEffect(() => {
        if (selectedConversation) {
            setMessages([]); // Clear messages when conversation changes
            setPage(1); // Reset page to 1
            fetchMessages(selectedConversation.id, 1); // Fetch first page of messages
            markAsRead(selectedConversation.id);

            const channel = echo.private(`chat.${selectedConversation.id}`)
                // Update messages in real-time
                .listen('MessageSentEvent', (e) => {
                    if (selectedConversationRef.current?.id === e.conversation_id) {
                        setMessages(prev => {
                            if (prev.find(m => m.id === e.id)) return prev;
                            // Prepend for column-reverse (bottom of screen)
                            return [e, ...prev];
                        });
                        markAsRead(e.conversation_id);
                    }

                    // Update last message in conversation list
                    setConversations(prev => prev.map(c =>
                        c.id === e.conversation_id
                            ? { ...c, messages: [{ ...e, is_read: false }], last_message_at: e.created_at }
                            : c
                    ));

                    // No need to markAsRead here, it's done inside the setMessages callback
                });

            return () => {
                echo.leave(`chat.${selectedConversation.id}`);
            };
        }
    }, [selectedConversation]);

    const fetchConversations = async (pageNum = 1, append = false) => {
        try {
            if (append) setLoadingMoreConvs(true);
            const res = await Api.get(`/client/chat/conversations?page=${pageNum}`);
            if (append) {
                setConversations(prev => [...prev, ...res.data.data]);
            } else {
                setConversations(res.data.data);
            }
            setHasMoreConvs(res.data.current_page < res.data.last_page);
            setConvPage(res.data.current_page);
            setLoading(false);
            setLoadingMoreConvs(false);
        } catch (error) {
            console.error("Failed to fetch conversations", error);
            setLoading(false);
            setLoadingMoreConvs(false);
        }
    };

    const handleSidebarScroll = (e) => {
        const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
        if (scrollTop + clientHeight >= scrollHeight - 20 && hasMoreConvs && !loadingMoreConvs) {
            fetchConversations(convPage + 1, true);
        }
    };

    const fetchMessages = async (id, pageNum, append = false) => {
        try {
            if (append) {
                setLoadingMoreMessages(true);
            } else {
                setLoadingMessages(true);
            }

            const res = await Api.get(`/client/chat/messages/${id}?page=${pageNum}`);
            if (append) {

                setMessages(prev => [...prev, ...res.data.data]);
            } else {
                setMessages(res.data.data);
            }
            setHasMore(res.data.current_page < res.data.last_page);
            setPage(res.data.current_page);
            setLoadingMoreMessages(false);
            setLoadingMessages(false);
        } catch (error) {
            console.error("Failed to fetch messages", error);
            setLoadingMoreMessages(false);
            setLoadingMessages(false);
        }
    };

    // Observer for "Load More" (Facebook style)
    useEffect(() => {
        if (!hasMore || loadingMoreMessages || !selectedConversation) return;

        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                fetchMessages(selectedConversation.id, page + 1, true);
            }
        }, { threshold: 0.1, root: messagesContainerRef.current });

        if (loadMoreRef.current) observer.observe(loadMoreRef.current);

        return () => observer.disconnect();
    }, [hasMore, loadingMoreMessages, selectedConversation, page]);

    const markAsRead = async (id) => {
        try {
            await Api.put(`/client/chat/read/${id}`);
            // Update local state to clear unread indicator
            setConversations(prev => prev.map(c =>
                c.id === id
                    ? { ...c, messages: c.messages.map(m => ({ ...m, is_read: true })) }
                    : c
            ));
        } catch (error) {
            // Silently fail
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedConversation) return;

        const originalMessage = newMessage;
        setNewMessage('');

        try {
            const res = await Api.post('/client/chat/send', {
                message: originalMessage,
                conversation_id: selectedConversation.id
            });
            const sentMsg = res.data.message;
            setMessages(prev => {
                if (prev.find(m => m.id === sentMsg.id)) return prev;
                // Prepend for column-reverse (bottom)
                return [sentMsg, ...prev];
            });

            // Update last message in sidebar
            setConversations(prev => prev.map(c =>
                c.id === selectedConversation.id
                    ? { ...c, messages: [{ message: originalMessage }], last_message_at: res.data.message.created_at }
                    : c
            ));
        } catch (error) {
            console.error("Failed to send message", error);
        }
    };

    const formatTime = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const filteredConversations = conversations
        .filter(c =>
            (c.user?.first_name + ' ' + c.user?.last_name).toLowerCase().includes(searchQuery.toLowerCase())
        )
        .sort((a, b) => new Date(b.last_message_at) - new Date(a.last_message_at));

    const isUnread = (conv) => {
        if (!conv.messages || conv.messages.length === 0) return false;
        const lastMsg = conv.messages[0];
        // If last message is from customer and not read
        return lastMsg.sender_id === conv.user_id && !lastMsg.is_read;
    };

    const isReplied = (conv) => {
        if (!conv.messages || conv.messages.length === 0) return false;
        const lastMsg = conv.messages[0];
        // If last message is from admin (not from customer)
        return lastMsg.sender_id !== conv.user_id;
    };

    return (
        <div className="admin-chat-container">
            {/* Sidebar */}
            <div className="chat-sidebar">
                <div className="sidebar-header">
                    <h2>Tin nhắn</h2>
                    {/* <div className="chat-search-wrapper">
                        <i className="search-icon">🔍</i>
                        <input
                            type="text"
                            placeholder="Tìm kiếm khách hàng..."
                            className="chat-search-input"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div> */}
                </div>

                <div className="conversation-list" onScroll={handleSidebarScroll}>
                    {loading ? (
                        <div className="p-4 text-center">Đang tải...</div>
                    ) : filteredConversations.length === 0 ? (
                        <div className="p-4 text-center text-gray-400">Không tìm thấy hội thoại</div>
                    ) : (
                        <>
                            {filteredConversations.map(conv => (
                                <div
                                    key={conv.id}
                                    className={`conversation-item ${selectedConversation?.id === conv.id ? 'active' : ''} ${isUnread(conv) ? 'unread' : ''} ${isReplied(conv) ? 'replied' : ''}`}
                                    onClick={() => setSelectedConversation(conv)}
                                >
                                    <div className="user-avatar-wrapper">
                                        <img
                                            src={conv.user?.avatar || `https://ui-avatars.com/api/?name=${conv.user?.first_name}+${conv.user?.last_name}&background=random`}
                                            alt=""
                                            className="user-avatar"
                                        />
                                    </div>
                                    <div className="conversation-info">
                                        <div className="user-name">
                                            {conv.user?.first_name} {conv.user?.last_name}
                                        </div>
                                        <div className="last-message">
                                            {conv.messages && conv.messages[0] ? conv.messages[0].message : 'Không có tin nhắn'}
                                        </div>
                                    </div>
                                    <div className="message-meta">
                                        <div className="message-time">
                                            {conv.last_message_at ? formatTime(conv.last_message_at) : ''}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {loadingMoreConvs && <div className="p-2 text-center text-xs opacity-50">Tải thêm...</div>}
                        </>
                    )}
                </div>
            </div>

            {/* Main Chat Area */}
            {selectedConversation ? (
                <div className="chat-main">
                    <div className="chat-header">
                        <div className="active-user-info">
                            <img
                                src={selectedConversation.user?.avatar || `https://ui-avatars.com/api/?name=${selectedConversation.user?.first_name}+${selectedConversation.user?.last_name}&background=random`}
                                alt=""
                                className="user-avatar"
                            />
                            <div className="font-bold mr-2 text-lg">
                                {selectedConversation.user?.first_name} {selectedConversation.user?.last_name}
                            </div>
                        </div>
                    </div>

                    <div
                        className="messages-container"
                        ref={messagesContainerRef}
                    >
                        {loadingMessages ? (
                            <div className="flex flex-col items-center justify-center h-full opacity-50">
                                <div className="animate-spin text-3xl mb-2">↻</div>
                                <p>Đang tải tin nhắn...</p>
                            </div>
                        ) : (
                            <>
                                {messages.map((msg, index) => {
                                    const sentByMe = msg.sender_id !== selectedConversation.user_id;

                                    return (
                                        <div
                                            key={msg.id || index}
                                            className={`message-bubble ${sentByMe ? 'message-sent' : 'message-received'}`}
                                        >
                                            <div className="message-content">{msg.message}</div>
                                            <div className="message-timestamp">
                                                {formatTime(msg.created_at)}
                                            </div>
                                        </div>
                                    );
                                })}

                                {/* Sentinel for loading MORE messages (OLDER) - Visually at TOP because of column-reverse */}
                                {hasMore && (
                                    <div ref={loadMoreRef} className="loading-more-indicator">
                                        {loadingMoreMessages ? (
                                            <><span className="animate-spin mr-2">↻</span> Đang tải...</>
                                        ) : (
                                            "Cuộn lên để xem thêm"
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    <div className="chat-input-area">
                        <form onSubmit={handleSendMessage} className="input-wrapper">
                            <input
                                type="text"
                                placeholder="Nhập tin nhắn..."
                                className="message-input"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                            />
                            <button type="submit" className="send-btn">
                                <svg
                                    viewBox="0 0 24 24"
                                    width="24"
                                    height="24"
                                    stroke="currentColor"
                                    strokeWidth="2"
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
                </div>
            ) : (
                <div className="no-chat-selected">
                    <div className="no-chat-icon">💬</div>
                    <h3>Chọn một hội thoại để bắt đầu</h3>
                    <p>Chào mừng bạn quay lại quản lý hỗ trợ khách hàng</p>
                </div>
            )}
        </div>
    );
};

export default AdminChat;
