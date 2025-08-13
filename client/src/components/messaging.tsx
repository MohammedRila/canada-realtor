import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useWebSocket } from '@/lib/websocket';
import { useAuth } from '@/lib/auth';
import { apiRequest } from '@/lib/queryClient';
import { Send, Phone, Video, MessageCircle, Paperclip } from 'lucide-react';
import type { Conversation, Message, Property } from '@shared/schema';

interface MessagingProps {
  className?: string;
}

export default function Messaging({ className = "" }: MessagingProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { isConnected, messages: wsMessages, sendMessage, setMessages } = useWebSocket();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch user conversations
  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ['/api/conversations'],
    enabled: !!user,
  });

  // Fetch messages for selected conversation
  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ['/api/conversations', selectedConversation, 'messages'],
    enabled: !!selectedConversation,
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (data: { conversationId: string; content: string }) => {
      if (isConnected) {
        // Send via WebSocket for real-time delivery
        sendMessage(data.conversationId, data.content);
      } else {
        // Fallback to REST API
        return apiRequest('POST', `/api/conversations/${data.conversationId}/messages`, {
          content: data.content,
        });
      }
    },
    onSuccess: () => {
      setMessageInput('');
      queryClient.invalidateQueries({ 
        queryKey: ['/api/conversations', selectedConversation, 'messages'] 
      });
    },
  });

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages, wsMessages]);

  // Update local messages when WebSocket messages arrive
  useEffect(() => {
    if (wsMessages.length > 0) {
      setMessages([]);
      queryClient.invalidateQueries({ 
        queryKey: ['/api/conversations', selectedConversation, 'messages'] 
      });
    }
  }, [wsMessages, selectedConversation, queryClient, setMessages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedConversation) return;
    
    sendMessageMutation.mutate({
      conversationId: selectedConversation,
      content: messageInput.trim(),
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date | string) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getOtherParticipant = (conversation: Conversation) => {
    if (!user) return null;
    
    // In a real app, you'd fetch user details for the other participant
    const otherUserId = conversation.buyerId === user.id ? conversation.sellerId : conversation.buyerId;
    const role = conversation.buyerId === user.id ? 'Seller' : 'Buyer';
    
    return {
      id: otherUserId,
      name: `User ${otherUserId.slice(0, 8)}`,
      role,
    };
  };

  if (!user) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <MessageCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">Please sign in to view messages</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`grid grid-cols-1 lg:grid-cols-3 gap-8 ${className}`}>
      {/* Conversations List */}
      <div className="lg:col-span-1">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center">
              <MessageCircle className="w-5 h-5 mr-2" />
              Messages
              {!isConnected && (
                <Badge variant="outline" className="ml-2 text-xs">
                  Offline
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {conversations.length === 0 ? (
              <div className="p-4 text-center text-slate-500">
                <MessageCircle className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p className="text-sm">No conversations yet</p>
                <p className="text-xs">Contact property owners to start messaging</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {conversations.map((conversation) => {
                  const otherParticipant = getOtherParticipant(conversation);
                  if (!otherParticipant) return null;

                  return (
                    <div
                      key={conversation.id}
                      className={`p-4 hover:bg-slate-50 cursor-pointer transition-colors ${
                        selectedConversation === conversation.id ? 'bg-primary-50 border-r-2 border-primary-600' : ''
                      }`}
                      onClick={() => setSelectedConversation(conversation.id)}
                      data-testid={`conversation-${conversation.id}`}
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar>
                          <AvatarFallback>
                            {otherParticipant.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {otherParticipant.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {conversation.lastMessageAt ? 
                                formatTime(conversation.lastMessageAt) : 
                                formatTime(conversation.createdAt)
                              }
                            </p>
                          </div>
                          <p className="text-sm text-slate-500 truncate">
                            {otherParticipant.role}
                          </p>
                          <Badge variant="outline" className="mt-1 text-xs">
                            Property #{conversation.propertyId.slice(0, 8)}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      {/* Chat Interface */}
      <div className="lg:col-span-2">
        <Card className="h-96 flex flex-col">
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <CardHeader className="pb-4 border-b border-slate-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarFallback>
                        {getOtherParticipant(conversations.find(c => c.id === selectedConversation)!)?.name?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-medium text-slate-900">
                        {getOtherParticipant(conversations.find(c => c.id === selectedConversation)!)?.name || 'Unknown User'}
                      </h4>
                      <p className="text-sm text-slate-500">
                        {getOtherParticipant(conversations.find(c => c.id === selectedConversation)!)?.role || 'Participant'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {isConnected && (
                      <Badge variant="outline" className="text-emerald-600 border-emerald-600">
                        Online
                      </Badge>
                    )}
                    <Button variant="ghost" size="sm">
                      <Phone className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Video className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              {/* Chat Messages */}
              <CardContent className="flex-1 p-4 overflow-y-auto custom-scrollbar" data-testid="chat-messages">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.senderId === user.id ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className="flex items-start space-x-2 max-w-xs lg:max-w-md">
                        {message.senderId !== user.id && (
                          <Avatar className="w-8 h-8">
                            <AvatarFallback className="text-xs">
                              {getOtherParticipant(conversations.find(c => c.id === selectedConversation)!)?.name?.charAt(0) || 'U'}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        <div className={`message-bubble ${message.senderId === user.id ? 'sent' : 'received'}`}>
                          <p className="text-sm">{message.content}</p>
                          <p className={`text-xs mt-1 ${message.senderId === user.id ? 'text-blue-100' : 'text-slate-500'}`}>
                            {formatTime(message.createdAt)}
                          </p>
                        </div>
                        {message.senderId === user.id && (
                          <Avatar className="w-8 h-8">
                            <AvatarFallback className="text-xs">
                              {user.firstName.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </CardContent>
              
              {/* Message Input */}
              <div className="p-4 border-t border-slate-200">
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm">
                    <Paperclip className="w-4 h-4" />
                  </Button>
                  <Input
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message..."
                    className="flex-1"
                    disabled={sendMessageMutation.isPending}
                    data-testid="input-message"
                  />
                  <Button 
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim() || sendMessageMutation.isPending}
                    data-testid="button-send-message"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <CardContent className="flex items-center justify-center h-full">
              <div className="text-center text-slate-500">
                <MessageCircle className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p className="text-lg">Select a conversation</p>
                <p className="text-sm">Choose a conversation from the list to start messaging</p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
