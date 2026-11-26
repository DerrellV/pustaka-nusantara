export type BookCategory =
  | 'Sastra'
  | 'Sejarah'
  | 'Arsitektur'
  | 'Filsafat'
  | 'Teknologi'
  | 'Sains & Ekologi';

export type LoanFormat = 'digital' | 'fisik';

export type LoanStatus = 'aktif' | 'dikembalikan';

export interface BookExcerptChapter {
  title: string;
  content: string;
}

export interface Book {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  category: BookCategory;
  year: number;
  publisher: string;
  isbn: string;
  callNumber: string;
  shelfLocation: string;
  pages: number;
  language: string;
  totalCopies: number;
  availableCopies: number;
  borrowCount: number;
  featured: boolean;
  coverImage: string | null;
  clothColor: string;
  synopsis: string;
  tableOfContents: string[];
  excerpt: BookExcerptChapter[];
  tags: string[];
}

export interface LoanRecord {
  id: string;
  loanCode: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  bookCategory: BookCategory;
  bookCallNumber: string;
  coverImage: string | null;
  clothColor: string;
  borrowerName: string;
  borrowerEmail: string;
  memberId: string;
  format: LoanFormat;
  durationDays: number;
  borrowedAt: string;
  dueDate: string;
  returnedAt: string | null;
  extended: boolean;
  status: LoanStatus;
}

export interface ReservationRecord {
  id: string;
  reservationCode: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  bookCallNumber: string;
  borrowerName: string;
  borrowerEmail: string;
  memberId: string;
  createdAt: string;
  queuePosition: number;
}

export interface CatalogStats {
  totalTitles: number;
  totalCopies: number;
  availableCopies: number;
  activeLoansCount: number;
  reservationsCount: number;
}

export interface BorrowCartItem {
  bookId: string;
  durationDays: 7 | 14 | 21;
  format: LoanFormat;
}

export interface BorrowerProfile {
  name: string;
  email: string;
  memberId: string;
}
