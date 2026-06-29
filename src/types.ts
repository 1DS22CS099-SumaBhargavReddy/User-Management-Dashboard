export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
}

export type SortField = 'id' | 'firstName' | 'lastName' | 'email' | 'department';
export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

export interface FilterConfig {
  firstName: string;
  lastName: string;
  email: string;
  department: string;
}

export type NotificationType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: NotificationType;
  message: string;
}
