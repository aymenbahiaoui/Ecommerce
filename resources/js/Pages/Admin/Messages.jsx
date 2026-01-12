import { Head } from "@inertiajs/react";
import { useState, useEffect } from "react";
import { FaEnvelope, FaEnvelopeOpen, FaTrash, FaEye, FaEyeSlash, FaSearch, FaFilter } from "react-icons/fa";
import axios from "axios";

export default function Messages({ auth }) {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [filter, setFilter] = useState("all"); // all, unread, read

    useEffect(() => {
        loadMessages();
    }, []);

    const loadMessages = async () => {
        try {
            const response = await axios.get('/admin/messages/data');
            setMessages(response.data.messages);
        } catch (error) {
            console.error('Error loading messages:', error);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (messageId) => {
        try {
            await axios.patch(`/admin/messages/${messageId}/read`);
            setMessages(prev => prev.map(msg => 
                msg.id === messageId ? { ...msg, read: true } : msg
            ));
        } catch (error) {
            console.error('Error marking message as read:', error);
        }
    };

    const markAsUnread = async (messageId) => {
        try {
            await axios.patch(`/admin/messages/${messageId}/unread`);
            setMessages(prev => prev.map(msg => 
                msg.id === messageId ? { ...msg, read: false } : msg
            ));
        } catch (error) {
            console.error('Error marking message as unread:', error);
        }
    };

    const deleteMessage = async (messageId) => {
        if (!confirm('Are you sure you want to delete this message?')) return;
        
        try {
            await axios.delete(`/admin/messages/${messageId}`);
            setMessages(prev => prev.filter(msg => msg.id !== messageId));
        } catch (error) {
            console.error('Error deleting message:', error);
        }
    };

    const openMessage = (message) => {
        setSelectedMessage(message);
        setShowModal(true);
        if (!message.read) {
            markAsRead(message.id);
        }
    };

    const filteredMessages = messages.filter(message => {
        const matchesSearch = message.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            message.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            message.message.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesFilter = filter === "all" || 
                            (filter === "unread" && !message.read) ||
                            (filter === "read" && message.read);
        
        return matchesSearch && matchesFilter;
    });

    const unreadCount = messages.filter(msg => !msg.read).length;

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <>
            <Head title="Admin - Messages" />
            
            <div className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                                    <FaEnvelope className="mr-3 text-indigo-600" />
                                    Contact Messages
                                </h1>
                                <p className="mt-2 text-gray-600">
                                    Manage and respond to customer inquiries
                                </p>
                            </div>
                            <div className="flex items-center space-x-4">
                                <div className="bg-indigo-100 text-indigo-800 px-4 py-2 rounded-lg">
                                    <span className="font-semibold">{unreadCount}</span> unread messages
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Search and Filter */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1 relative">
                                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search messages..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>
                            <div className="relative">
                                <FaFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <select
                                    value={filter}
                                    onChange={(e) => setFilter(e.target.value)}
                                    className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white"
                                >
                                    <option value="all">All Messages</option>
                                    <option value="unread">Unread Only</option>
                                    <option value="read">Read Only</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Messages List */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                        {filteredMessages.length === 0 ? (
                            <div className="p-8 text-center">
                                <FaEnvelope className="mx-auto text-6xl text-gray-300 mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No messages found</h3>
                                <p className="text-gray-500">
                                    {searchTerm || filter !== "all" 
                                        ? "Try adjusting your search or filter criteria"
                                        : "No contact messages yet"
                                    }
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-200">
                                {filteredMessages.map((message) => (
                                    <div
                                        key={message.id}
                                        className={`p-6 hover:bg-gray-50 transition-colors cursor-pointer ${
                                            !message.read ? 'bg-blue-50' : ''
                                        }`}
                                        onClick={() => openMessage(message)}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center space-x-3 mb-2">
                                                    {!message.read && (
                                                        <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                                    )}
                                                    <h3 className="text-lg font-semibold text-gray-900">
                                                        {message.name}
                                                    </h3>
                                                    <span className="text-sm text-gray-500">
                                                        {message.email}
                                                    </span>
                                                </div>
                                                <p className="text-gray-600 line-clamp-2 mb-2">
                                                    {message.message}
                                                </p>
                                                <div className="flex items-center space-x-4 text-sm text-gray-500">
                                                    <span>{message.phone}</span>
                                                    <span>•</span>
                                                    <span>{new Date(message.created_at).toLocaleDateString()}</span>
                                                    <span>•</span>
                                                    <span>{new Date(message.created_at).toLocaleTimeString()}</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-2 ml-4">
                                                {message.read ? (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            markAsUnread(message.id);
                                                        }}
                                                        className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                                                        title="Mark as unread"
                                                    >
                                                        <FaEyeSlash />
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            markAsRead(message.id);
                                                        }}
                                                        className="p-2 text-blue-400 hover:text-blue-600 transition-colors"
                                                        title="Mark as read"
                                                    >
                                                        <FaEye />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        deleteMessage(message.id);
                                                    }}
                                                    className="p-2 text-red-400 hover:text-red-600 transition-colors"
                                                    title="Delete message"
                                                >
                                                    <FaTrash />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Message Modal */}
            {showModal && selectedMessage && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-gray-900">Message Details</h2>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                                >
                                    ×
                                </button>
                            </div>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">From:</label>
                                    <p className="text-lg font-semibold text-gray-900">{selectedMessage.name}</p>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email:</label>
                                    <p className="text-gray-900">{selectedMessage.email}</p>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone:</label>
                                    <p className="text-gray-900">{selectedMessage.phone}</p>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date:</label>
                                    <p className="text-gray-900">
                                        {new Date(selectedMessage.created_at).toLocaleDateString()} at{' '}
                                        {new Date(selectedMessage.created_at).toLocaleTimeString()}
                                    </p>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Message:</label>
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <p className="text-gray-900 whitespace-pre-wrap">{selectedMessage.message}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-gray-200">
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                >
                                    Close
                                </button>
                                <a
                                    href={`mailto:${selectedMessage.email}?subject=Re: Your message from ${selectedMessage.name}`}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                                >
                                    Reply via Email
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
