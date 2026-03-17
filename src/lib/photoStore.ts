export interface StoredPhoto {
  id: string;
  title: string;
  location: string;
  date: string;
  likes: number;
  comments: number;
  color: string;
  uploadedBy: string;
  familyId: string;
  familyName: string;
  imageData?: string; // base64 data URL
}

const PHOTOS_KEY = 'onefamily_photos';

const defaultPhotos: StoredPhoto[] = [
  { id: 'p1', title: 'Family Reunion', location: 'Kigali', date: 'Mar 5, 2026', likes: 12, comments: 3, color: 'from-primary to-accent', uploadedBy: 'John', familyId: '1', familyName: 'Doe Family' },
  { id: 'p2', title: 'Birthday Party', location: 'Musanze', date: 'Mar 3, 2026', likes: 8, comments: 5, color: 'from-secondary to-info', uploadedBy: 'Sarah', familyId: '1', familyName: 'Doe Family' },
  { id: 'p3', title: 'Garden Picnic', location: 'Huye', date: 'Feb 28, 2026', likes: 15, comments: 2, color: 'from-accent to-warning', uploadedBy: 'Marie', familyId: '1', familyName: 'Doe Family' },
  { id: 'p4', title: 'Wedding Day', location: 'Rubavu', date: 'Feb 20, 2026', likes: 42, comments: 18, color: 'from-primary to-destructive', uploadedBy: 'David', familyId: '2', familyName: 'Smith Family' },
  { id: 'p5', title: 'New Year', location: 'Kigali', date: 'Jan 1, 2026', likes: 35, comments: 12, color: 'from-info to-secondary', uploadedBy: 'Emma', familyId: '2', familyName: 'Smith Family' },
  { id: 'p6', title: 'Camping Trip', location: 'Nyungwe', date: 'Dec 2025', likes: 22, comments: 7, color: 'from-success to-secondary', uploadedBy: 'Peter', familyId: '3', familyName: 'Extended Family' },
  { id: 'p7', title: 'Graduation', location: 'Kigali', date: 'Nov 2025', likes: 55, comments: 24, color: 'from-accent to-primary', uploadedBy: 'Grace', familyId: '3', familyName: 'Extended Family' },
  { id: 'p8', title: 'Sunday Brunch', location: 'Gisenyi', date: 'Oct 2025', likes: 18, comments: 6, color: 'from-secondary to-accent', uploadedBy: 'Paul', familyId: '3', familyName: 'Extended Family' },
];

export const loadPhotos = (): StoredPhoto[] => {
  try {
    const stored = localStorage.getItem(PHOTOS_KEY);
    return stored ? JSON.parse(stored) : defaultPhotos;
  } catch {
    return defaultPhotos;
  }
};

export const savePhotos = (photos: StoredPhoto[]) => {
  localStorage.setItem(PHOTOS_KEY, JSON.stringify(photos));
};

export const addPhoto = (photo: StoredPhoto) => {
  const photos = loadPhotos();
  photos.unshift(photo);
  savePhotos(photos);
  return photos;
};

export const getPhotosByFamily = (familyId: string): StoredPhoto[] => {
  return loadPhotos().filter(p => p.familyId === familyId);
};

export const getAllPhotos = (): StoredPhoto[] => {
  return loadPhotos();
};

export const deletePhoto = (photoId: string) => {
  const photos = loadPhotos().filter(p => p.id !== photoId);
  savePhotos(photos);
  return photos;
};

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const gradientColors = [
  'from-primary to-accent',
  'from-secondary to-info',
  'from-accent to-warning',
  'from-primary to-destructive',
  'from-info to-secondary',
  'from-success to-secondary',
  'from-accent to-primary',
  'from-secondary to-accent',
];

export const randomGradient = () => gradientColors[Math.floor(Math.random() * gradientColors.length)];
