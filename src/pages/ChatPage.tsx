import { useState, useRef, useEffect } from 'react';
import { Send, Image, Smile, Phone, Video, MoreVertical, Search, Circle, Reply, X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/components/AppLayout';

interface Message {
  id: number;
  sender: string;
  text: string;
  time: string;
  isMine: boolean;
  replyTo?: { sender: string; text: string };
}

interface Contact {
  id: number;
  name: string;
  lastMessage: string;
  time: string;
  online: boolean;
  unread: number;
  isGroup?: boolean;
  familyId?: string;
  members?: string[];
}

const initialContacts: Contact[] = [
  { id: 1, name: 'Doe Family', lastMessage: 'Sarah: Great photo!', time: '2m', online: true, unread: 3, isGroup: true, familyId: '1', members: ['John Doe', 'Sarah Doe', 'Marie Doe'] },
  { id: 2, name: 'Smith Family', lastMessage: 'Emma: Photo uploaded', time: '1d', online: true, unread: 0, isGroup: true, familyId: '2', members: ['David Smith', 'Emma Smith'] },
];

const initialMessages: Record<number, Message[]> = {
  1: [
    { id: 1, sender: 'Sarah Doe', text: 'Hey everyone! Check out these photos from the reunion 🎉', time: '10:30 AM', isMine: false },
    { id: 2, sender: 'John Doe', text: 'These look amazing! Such a great day ❤️', time: '10:32 AM', isMine: false },
    { id: 3, sender: 'Marie Doe', text: 'Can someone share the group photo?', time: '10:35 AM', isMine: false },
    { id: 4, sender: 'Sarah Doe', text: "Let's plan another get-together next month!", time: '10:42 AM', isMine: false },
  ],
  2: [
    { id: 1, sender: 'David Smith', text: 'Thanks for sharing those photos', time: '2:00 PM', isMine: false },
    { id: 2, sender: 'Emma Smith', text: 'I just uploaded new photos to the gallery', time: '3:00 PM', isMine: false },
  ],
};

const getTimeNow = () => {
  const now = new Date();
  return now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
};

const ChatPage = () => {
  const { t } = useI18n();
  const [contacts, setContacts] = useState<Contact[]>(initialContacts);
  const [selectedContact, setSelectedContact] = useState<Contact>(initialContacts[0]);
  const [allMessages, setAllMessages] = useState<Record<number, Message[]>>(initialMessages);
  const [message, setMessage] = useState('');
  const [showContacts, setShowContacts] = useState(true);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sendAs, setSendAs] = useState<string>(''); // current member sending
  const [showMemberPicker, setShowMemberPicker] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentMessages = allMessages[selectedContact.id] || [];
  const currentMembers = selectedContact.members || [];

  // Set default sendAs when contact changes
  useEffect(() => {
    if (currentMembers.length > 0) {
      setSendAs(currentMembers[0]);
    }
  }, [selectedContact.id]);

  const filteredContacts = contacts.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages]);

  const handleSend = () => {
    if (!message.trim() || !sendAs) return;

    const newMsg: Message = {
      id: Date.now(),
      sender: sendAs,
      text: message.trim(),
      time: getTimeNow(),
      isMine: false,
      replyTo: replyTo ? { sender: replyTo.sender, text: replyTo.text } : undefined,
    };

    setAllMessages(prev => ({
      ...prev,
      [selectedContact.id]: [...(prev[selectedContact.id] || []), newMsg],
    }));

    setContacts(prev => prev.map(c =>
      c.id === selectedContact.id
        ? { ...c, lastMessage: `${sendAs.split(' ')[0]}: ${message.trim()}`, time: 'now' }
        : c
    ));

    setMessage('');
    setReplyTo(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <AppLayout>
      <div className="h-[calc(100vh-8rem)] flex rounded-2xl overflow-hidden border border-border shadow-card bg-card">
        {/* Contacts List */}
        <div className={`w-80 border-r border-border flex flex-col bg-card ${showContacts ? 'flex' : 'hidden lg:flex'}`}>
          <div className="p-4 border-b border-border">
            <h2 className="text-lg font-display font-bold text-foreground mb-3">{t('chat.title')}</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('common.search')}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-sm"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredContacts.map((contact) => (
              <div
                key={contact.id}
                onClick={() => {
                  setSelectedContact(contact);
                  setShowContacts(false);
                  setReplyTo(null);
                  // Clear unread
                  setContacts(prev => prev.map(c => c.id === contact.id ? { ...c, unread: 0 } : c));
                }}
                className={`flex items-center gap-3 p-4 cursor-pointer transition-all hover:bg-muted ${
                  selectedContact.id === contact.id ? 'bg-primary/5 border-l-4 border-l-primary' : ''
                }`}
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-full gradient-secondary flex items-center justify-center text-primary-foreground font-bold text-sm">
                    {contact.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  {contact.online && (
                    <Circle className="absolute -bottom-0.5 -right-0.5 w-4 h-4 text-success fill-success" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-foreground truncate">{contact.name}</span>
                    <span className="text-xs text-muted-foreground">{contact.time}</span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">{contact.lastMessage}</p>
                </div>
                {contact.unread > 0 && (
                  <div className="w-5 h-5 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-[10px] font-bold">
                    {contact.unread}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`flex-1 flex flex-col ${!showContacts ? 'flex' : 'hidden lg:flex'}`}>
          {/* Chat Header */}
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => setShowContacts(true)} className="lg:hidden p-1 rounded-lg hover:bg-muted">
                ←
              </button>
              <div className="w-10 h-10 rounded-full gradient-secondary flex items-center justify-center text-primary-foreground font-bold text-sm">
                {selectedContact.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <p className="font-display font-bold text-foreground text-sm">{selectedContact.name}</p>
                <p className="text-xs text-success font-medium">
                  {selectedContact.online ? t('chat.online') : 'Offline'}
                  {selectedContact.isGroup && selectedContact.members && ` · ${selectedContact.members.length} members`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2.5 rounded-xl hover:bg-muted transition-colors"><Phone className="w-4 h-4 text-muted-foreground" /></button>
              <button className="p-2.5 rounded-xl hover:bg-muted transition-colors"><Video className="w-4 h-4 text-muted-foreground" /></button>
              <button className="p-2.5 rounded-xl hover:bg-muted transition-colors"><MoreVertical className="w-4 h-4 text-muted-foreground" /></button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {currentMessages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.isMine ? 'justify-end' : 'justify-start'} group`}
              >
                <div className="relative max-w-[70%]">
                  {/* Reply reference */}
                  {msg.replyTo && (
                    <div className={`mb-1 px-3 py-1.5 rounded-lg text-xs border-l-2 ${
                      msg.isMine
                        ? 'bg-primary/10 border-l-primary text-foreground'
                        : 'bg-muted/70 border-l-muted-foreground text-muted-foreground'
                    }`}>
                      <span className="font-semibold">{msg.replyTo.sender}</span>
                      <p className="truncate">{msg.replyTo.text}</p>
                    </div>
                  )}
                  <div className={`px-4 py-3 rounded-2xl ${
                    msg.isMine
                      ? 'gradient-primary text-primary-foreground rounded-br-md'
                      : 'bg-muted text-foreground rounded-bl-md'
                  }`}>
                    {!msg.isMine && <p className="text-xs font-semibold mb-1 opacity-70">{msg.sender}</p>}
                    <p className="text-sm">{msg.text}</p>
                    <p className={`text-[10px] mt-1 ${msg.isMine ? 'text-primary-foreground/60' : 'text-muted-foreground'}`}>{msg.time}</p>
                  </div>
                  {/* Reply button */}
                  <button
                    onClick={() => setReplyTo(msg)}
                    className={`absolute top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-full bg-background border border-border shadow-sm hover:bg-muted ${
                      msg.isMine ? '-left-10' : '-right-10'
                    }`}
                    title="Reply"
                  >
                    <Reply className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                </div>
              </motion.div>
            ))}

            <div ref={messagesEndRef} />
          </div>

          {/* Reply Preview */}
          <AnimatePresence>
            {replyTo && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="px-4 border-t border-border overflow-hidden"
              >
                <div className="flex items-center gap-3 py-2">
                  <Reply className="w-4 h-4 text-primary shrink-0" />
                  <div className="flex-1 min-w-0 border-l-2 border-primary pl-3">
                    <p className="text-xs font-semibold text-primary">{replyTo.sender}</p>
                    <p className="text-xs text-muted-foreground truncate">{replyTo.text}</p>
                  </div>
                  <button onClick={() => setReplyTo(null)} className="p-1 rounded-full hover:bg-muted">
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Message Input */}
          <div className="p-4 border-t border-border space-y-3">
            {/* Send As selector */}
            {currentMembers.length > 0 && (
              <div className="relative">
                <button
                  onClick={() => setShowMemberPicker(!showMemberPicker)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted text-sm text-foreground hover:bg-muted/80 transition-colors"
                >
                  <div className="w-5 h-5 rounded-full gradient-secondary flex items-center justify-center text-[8px] text-primary-foreground font-bold">
                    {sendAs.split(' ').map(n => n[0]).join('')}
                  </div>
                  <span className="font-medium">Sending as <span className="text-primary">{sendAs}</span></span>
                  <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${showMemberPicker ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {showMemberPicker && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="absolute bottom-full left-0 mb-2 bg-card border border-border rounded-xl shadow-lg overflow-hidden z-10"
                    >
                      {currentMembers.map((member) => (
                        <button
                          key={member}
                          onClick={() => { setSendAs(member); setShowMemberPicker(false); }}
                          className={`flex items-center gap-2 w-full px-4 py-2.5 text-sm hover:bg-muted transition-colors ${
                            sendAs === member ? 'bg-primary/10 text-primary' : 'text-foreground'
                          }`}
                        >
                          <div className="w-6 h-6 rounded-full gradient-secondary flex items-center justify-center text-[9px] text-primary-foreground font-bold">
                            {member.split(' ').map(n => n[0]).join('')}
                          </div>
                          <span className="font-medium">{member}</span>
                          {sendAs === member && <span className="ml-auto text-xs text-primary">✓</span>}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <div className="flex items-center gap-3">
              <button className="p-2.5 rounded-xl hover:bg-muted transition-colors">
                <Image className="w-5 h-5 text-muted-foreground" />
              </button>
              <button className="p-2.5 rounded-xl hover:bg-muted transition-colors">
                <Smile className="w-5 h-5 text-muted-foreground" />
              </button>
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`${t('chat.typeMessage')} (as ${sendAs})`}
                className="flex-1 px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
              />
              <button
                onClick={handleSend}
                disabled={!message.trim()}
                className="gradient-primary p-3 rounded-xl shadow-soft hover:opacity-90 transition-all disabled:opacity-50"
              >
                <Send className="w-5 h-5 text-primary-foreground" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default ChatPage;
