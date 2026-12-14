// Telif süresi dolmuş klasikler. Metin Project Gutenberg'den laptopa indirilir.
import type { Level } from '@/lib/cefr';

export type Book = { id: number; title: string; author: string; level: 'Kolay' | 'Orta' | 'Zor' };

const shelf = (level: Book['level'], rows: [number, string, string][]): Book[] => rows.map(([id, title, author]) => ({ id, title, author, level }));

export const BOOKS: Book[] = [
  ...shelf('Kolay', [
    [21, "Aesop's Fables", 'Aesop'],
    [14838, 'The Tale of Peter Rabbit', 'Beatrix Potter'],
    [11757, 'The Velveteen Rabbit', 'Margery Williams'],
    [2591, "Grimms' Fairy Tales", 'Grimm Kardeşler'],
    [902, 'The Happy Prince', 'Oscar Wilde'],
    [55, 'The Wonderful Wizard of Oz', 'L. Frank Baum'],
    [2781, 'Just So Stories', 'Rudyard Kipling'],
    [500, 'The Adventures of Pinocchio', 'C. Collodi'],
    [67098, 'Winnie-the-Pooh', 'A. A. Milne'],
  ]),
  ...shelf('Orta', [
    [11, "Alice's Adventures in Wonderland", 'Lewis Carroll'],
    [16, 'Peter Pan', 'J. M. Barrie'],
    [17396, 'The Secret Garden', 'F. H. Burnett'],
    [146, 'A Little Princess', 'F. H. Burnett'],
    [236, 'The Jungle Book', 'Rudyard Kipling'],
    [271, 'Black Beauty', 'Anna Sewell'],
    [45, 'Anne of Green Gables', 'L. M. Montgomery'],
    [74, 'The Adventures of Tom Sawyer', 'Mark Twain'],
    [215, 'The Call of the Wild', 'Jack London'],
    [910, 'White Fang', 'Jack London'],
    [289, 'The Wind in the Willows', 'Kenneth Grahame'],
    [120, 'Treasure Island', 'R. L. Stevenson'],
    [46, 'A Christmas Carol', 'Charles Dickens'],
    [1661, 'The Adventures of Sherlock Holmes', 'Arthur Conan Doyle'],
    [103, 'Around the World in Eighty Days', 'Jules Verne'],
    [35, 'The Time Machine', 'H. G. Wells'],
    [514, 'Little Women', 'Louisa May Alcott'],
  ]),
  ...shelf('Zor', [
    [36, 'The War of the Worlds', 'H. G. Wells'],
    [164, 'Twenty Thousand Leagues under the Sea', 'Jules Verne'],
    [521, 'Robinson Crusoe', 'Daniel Defoe'],
    [829, "Gulliver's Travels", 'Jonathan Swift'],
    [43, 'Dr. Jekyll and Mr. Hyde', 'R. L. Stevenson'],
    [84, 'Frankenstein', 'Mary Shelley'],
    [345, 'Dracula', 'Bram Stoker'],
    [174, 'The Picture of Dorian Gray', 'Oscar Wilde'],
    [1342, 'Pride and Prejudice', 'Jane Austen'],
    [1260, 'Jane Eyre', 'Charlotte Brontë'],
    [1400, 'Great Expectations', 'Charles Dickens'],
    [730, 'Oliver Twist', 'Charles Dickens'],
    [76, 'Adventures of Huckleberry Finn', 'Mark Twain'],
    [64317, 'The Great Gatsby', 'F. Scott Fitzgerald'],
  ]),
];

/** CEFR seviyesine uygun raflar (en uygun önce). */
export const BOOK_BANDS: Record<Level, Book['level'][]> = {
  A1: ['Kolay'], A2: ['Kolay'], B1: ['Orta', 'Kolay'], B2: ['Orta', 'Zor'], C1: ['Zor', 'Orta'], C2: ['Zor'],
};

export const bookById = (id: number) => BOOKS.find((x) => x.id === id);
