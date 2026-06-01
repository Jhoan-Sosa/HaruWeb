export interface User {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: 'client' | 'admin';
  createdAt: Date;
}