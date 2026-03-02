// ─── User & Auth ───
export type UserRole = "admin" | "patient";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  role: UserRole;
  theme: "light" | "dark" | "system";
  created_at: string;
  updated_at: string;
}

// ─── Emotions ───
export type EmotionLabel =
  | "joy"
  | "sadness"
  | "anger"
  | "fear"
  | "surprise"
  | "disgust"
  | "neutral";

export interface CheckIn {
  id: string;
  user_id: string;
  text: string;
  emotion: EmotionLabel;
  emotion_score: number;
  emoji: string;
  source: "text" | "voice";
  created_at: string;
}

// ─── Recommendations ───
export type ActivityCategory =
  | "meditation"
  | "exercise"
  | "breathing"
  | "journaling"
  | "social"
  | "creative"
  | "sky_photo"
  | "other";

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  category: ActivityCategory;
  target_emotions: EmotionLabel[];
  duration_minutes: number;
  icon: string;
}

export interface UserActivity {
  id: string;
  user_id: string;
  recommendation_id: string;
  completed: boolean;
  photo_url?: string | null;
  photo_verified?: boolean;
  created_at: string;
  completed_at?: string | null;
}

// ─── Shared Pet ───
export interface SharedPet {
  id: string;
  name: string;
  owner_id: string;
  partner_id: string | null;
  invite_code: string;
  happiness_percent: number;
  created_at: string;
}

export interface PetActivity {
  id: string;
  pet_id: string;
  user_id: string;
  activity_type: string;
  created_at: string;
}

// ─── Crisis ───
export interface CrisisResource {
  id: string;
  country: string;
  name: string;
  phone: string;
  url?: string;
  description: string;
}

// ─── Notifications ───
export interface AppNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  read: boolean;
  type: "reminder" | "crisis" | "pet" | "recommendation" | "system";
  created_at: string;
}

// ─── Sentiment Analysis ───
export interface SentimentResult {
  label: EmotionLabel;
  score: number;
}
