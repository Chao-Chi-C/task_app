export interface User {
  id: string;
  username: string;
  email: string;
  avatar_url?: string;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  publisher_id: string;
  publisher_name: string;
  publisher_avatar?: string;
  acceptor_id?: string;
  acceptor_name?: string;
  acceptor_avatar?: string;
  status: 'open' | 'accepted' | 'completed';
  category?: string;
  images: string[];
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  task_id: string;
  sender_id: string;
  sender_name: string;
  sender_avatar?: string;
  receiver_id: string;
  receiver_name: string;
  receiver_avatar?: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  content: string;
  is_read: boolean;
  related_task_id?: string;
  task_title?: string;
  created_at: string;
}

export interface Conversation {
  task_id: string;
  task_title: string;
  task_status: string;
  other_user_id: string;
  other_user_name: string;
  other_user_avatar?: string;
  last_message?: string;
  last_message_time?: string;
  unread_count: number;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface ApiError {
  error: string;
}

