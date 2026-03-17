import { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, X, Trash2, Image, Heart, MessageCircle, UserPlus, CalendarPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AppLayout from '@/components/AppLayout';
import { Activity, FamilyEvent, loadActivities, loadEvents, addEvent, deleteEvent } from '@/lib/activityStore';

const activityIcons: Record<Activity['type'], typeof Image> = {
  photo_upload: Image,
  comment: MessageCircle,
  reaction: Heart,
  member_joined: UserPlus,
  event_created: CalendarPlus,
};

const activityColors: Record<Activity['type'], string> = {
  photo_upload: 'bg-primary/15 text-primary',
  comment: 'bg-accent/15 text-accent-foreground',
  reaction: 'bg-destructive/15 text-destructive',
  member_joined: 'bg-secondary text-secondary-foreground',
  event_created: 'bg-muted text-foreground',
};

const formatTimeAgo = (timestamp: string) => {
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

const ConnectedPage = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [events, setEvents] = useState<FamilyEvent[]>([]);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newFamily, setNewFamily] = useState('');

  useEffect(() => {
    setActivities(loadActivities());
    setEvents(loadEvents());
  }, []);

  const upcomingEvents = events
    .filter(e => new Date(e.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const pastEvents = events
    .filter(e => new Date(e.date) < new Date())
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleAddEvent = () => {
    if (!newTitle.trim() || !newDate) return;
    const event: FamilyEvent = {
      id: Date.now().toString(),
      title: newTitle.trim(),
      date: newDate,
      description: newDesc.trim(),
      familyName: newFamily.trim() || 'All Families',
      createdBy: 'You',
    };
    setEvents(addEvent(event));
    setShowAddEvent(false);
    setNewTitle('');
    setNewDate('');
    setNewDesc('');
    setNewFamily('');
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(deleteEvent(id));
  };

  const formatEventDate = (date: string) =>
    new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  const daysUntil = (date: string) => {
    const diff = Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    return `In ${diff} days`;
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Stay Connected</h1>
          <p className="text-muted-foreground mt-1">Activity feed & family events</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Activity Feed */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-display font-bold text-foreground flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" /> Recent Activity
            </h2>
            <div className="space-y-3">
              {activities.map((activity, i) => {
                const Icon = activityIcons[activity.type];
                return (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-start gap-3 p-4 bg-card rounded-xl border border-border"
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${activityColors[activity.type]}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">
                        <span className="font-bold">{activity.user}</span>{' '}
                        {activity.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <span>{formatTimeAgo(activity.timestamp)}</span>
                        {activity.familyName && (
                          <>
                            <span>·</span>
                            <span className="text-primary font-medium">{activity.familyName}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Events Calendar */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-display font-bold text-foreground flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" /> Events
              </h2>
              <button
                onClick={() => setShowAddEvent(true)}
                className="p-2 rounded-xl gradient-primary text-primary-foreground shadow-soft hover:opacity-90 transition-all"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Upcoming */}
            {upcomingEvents.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Upcoming</p>
                {upcomingEvents.map((event, i) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="group p-4 bg-card rounded-xl border border-border relative"
                  >
                    <button
                      onClick={() => handleDeleteEvent(event.id)}
                      className="absolute top-2 right-2 p-1 rounded-lg text-destructive opacity-0 group-hover:opacity-100 hover:bg-destructive/10 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex flex-col items-center justify-center shrink-0">
                        <span className="text-xs font-bold text-primary">
                          {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
                        </span>
                        <span className="text-lg font-bold text-primary leading-none">
                          {new Date(event.date).getDate()}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-foreground text-sm">{event.title}</h3>
                        <p className="text-xs text-primary font-medium">{daysUntil(event.date)}</p>
                        {event.description && (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{event.description}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">{event.familyName}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Past */}
            {pastEvents.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Past</p>
                {pastEvents.slice(0, 3).map(event => (
                  <div key={event.id} className="p-3 bg-muted/50 rounded-xl opacity-70">
                    <h3 className="font-bold text-foreground text-sm">{event.title}</h3>
                    <p className="text-xs text-muted-foreground">{formatEventDate(event.date)} · {event.familyName}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Add Event Modal */}
        <AnimatePresence>
          {showAddEvent && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowAddEvent(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-card rounded-2xl p-6 w-full max-w-md shadow-elevated border border-border"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-display font-bold text-foreground">New Event</h2>
                  <button onClick={() => setShowAddEvent(false)} className="p-2 rounded-xl hover:bg-muted transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-3">
                  <input
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    placeholder="Event title *"
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  />
                  <input
                    type="date"
                    value={newDate}
                    onChange={e => setNewDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  />
                  <input
                    value={newFamily}
                    onChange={e => setNewFamily(e.target.value)}
                    placeholder="Family name"
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  />
                  <textarea
                    value={newDesc}
                    onChange={e => setNewDesc(e.target.value)}
                    placeholder="Description (optional)"
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-none"
                  />
                </div>
                <button
                  onClick={handleAddEvent}
                  disabled={!newTitle.trim() || !newDate}
                  className="w-full gradient-primary text-primary-foreground py-3 rounded-xl font-bold mt-4 shadow-soft hover:opacity-90 transition-all disabled:opacity-40"
                >
                  Create Event
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
};

export default ConnectedPage;
