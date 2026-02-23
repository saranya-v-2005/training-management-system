// ----------------------
// Subject Model
// ----------------------
export interface Subject {
  id: string;
  name: string;
  createdAt: number;
}

// ----------------------
// Course Model
// ----------------------
export interface Course {
  id: string;
  name: string;
  subjectIds: string[]; // Linked subjects
  createdAt: number;
}

// ----------------------
// Batch Model
// ----------------------
export interface Batch {
  id: string;
  name: string;
  courseId: string; // Course this batch belongs to
  startTime: string;
  endTime: string;
  createdAt: number;
}

// ----------------------
// Student Model
// ----------------------
export interface Student {
  id: string;
  name: string;
  courseId: string;
  batchId: string;
  createdAt: number;
}

// ----------------------
// Global App State
// ----------------------
export interface AppState {
  subjects: Subject[];
  courses: Course[];
  batches: Batch[];
  students: Student[];
}