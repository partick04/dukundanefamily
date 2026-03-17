export interface Activity {
  id: string;
  type: 'photo_upload' | 'comment' | 'reaction' | 'member_joined' | 'event_created';
  user: string;
  description: string;
  timestamp: string;
  familyName?: string;
}

export interface FamilyEvent {
  id: string;
  title: string;
  date: string;
  description: string;
  familyName: string;
  createdBy: string;
}

const ACTIVITIES_KEY = 'onefamily_activities';
const EVENTS_KEY = 'onefamily_events';

const defaultActivities: Activity[] = [
  { id: 'a1', type: 'photo_upload', user: 'John', description: 'uploaded "Family Reunion" to Doe Family', timestamp: '2026-03-05T10:00:00Z', familyName: 'Doe Family' },
  { id: 'a2', type: 'reaction', user: 'Sarah', description: 'loved "Wedding Day"', timestamp: '2026-03-04T15:30:00Z', familyName: 'Smith Family' },
  { id: 'a3', type: 'comment', user: 'Marie', description: 'commented on "Garden Picnic"', timestamp: '2026-03-03T09:20:00Z', familyName: 'Doe Family' },
  { id: 'a4', type: 'member_joined', user: 'Grace', description: 'joined Extended Family', timestamp: '2026-03-02T14:00:00Z', familyName: 'Extended Family' },
  { id: 'a5', type: 'photo_upload', user: 'David', description: 'uploaded "Birthday Party" to Smith Family', timestamp: '2026-03-01T11:45:00Z', familyName: 'Smith Family' },
  { id: 'a6', type: 'event_created', user: 'Emma', description: 'created event "Easter Gathering"', timestamp: '2026-02-28T08:00:00Z', familyName: 'Smith Family' },
];

const defaultEvents: FamilyEvent[] = [
  { id: 'e1', title: 'Easter Gathering', date: '2026-04-05', description: 'Annual Easter celebration at grandma\'s house', familyName: 'Smith Family', createdBy: 'Emma' },
  { id: 'e2', title: 'Marie\'s Birthday', date: '2026-03-20', description: 'Turning 15! Party at Kigali Garden', familyName: 'Doe Family', createdBy: 'Sarah' },
  { id: 'e3', title: 'Family Reunion BBQ', date: '2026-04-15', description: 'Annual reunion picnic at Nyungwe Park', familyName: 'Extended Family', createdBy: 'Peter' },
  { id: 'e4', title: 'Anniversary Dinner', date: '2026-05-10', description: 'John & Sarah\'s 20th anniversary', familyName: 'Doe Family', createdBy: 'John' },
];

export const loadActivities = (): Activity[] => {
  try {
    const stored = localStorage.getItem(ACTIVITIES_KEY);
    return stored ? JSON.parse(stored) : defaultActivities;
  } catch {
    return defaultActivities;
  }
};

export const loadEvents = (): FamilyEvent[] => {
  try {
    const stored = localStorage.getItem(EVENTS_KEY);
    return stored ? JSON.parse(stored) : defaultEvents;
  } catch {
    return defaultEvents;
  }
};

export const saveEvents = (events: FamilyEvent[]) => {
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
};

export const addEvent = (event: FamilyEvent) => {
  const events = loadEvents();
  events.unshift(event);
  saveEvents(events);
  return events;
};

export const deleteEvent = (eventId: string) => {
  const events = loadEvents().filter(e => e.id !== eventId);
  saveEvents(events);
  return events;
};
