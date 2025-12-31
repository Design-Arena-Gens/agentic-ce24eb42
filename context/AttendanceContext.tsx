'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AttendanceRecord, AttendanceStatus, AttendanceSummaryItem, Student } from '@/types';

const STUDENT_STORAGE_KEY = 'attendance-system/students';
const RECORD_STORAGE_KEY = 'attendance-system/records';

interface AttendanceContextValue {
  students: Student[];
  records: AttendanceRecord[];
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  addStudent: (student: Omit<Student, 'id'>) => void;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  toggleStudentActiveState: (id: string, isActive: boolean) => void;
  recordAttendance: (payload: {
    studentId: string;
    date: string;
    status: AttendanceStatus;
    note?: string;
  }) => void;
  deleteAttendanceRecord: (recordId: string) => void;
  getStudentById: (id: string) => Student | undefined;
  summaries: AttendanceSummaryItem[];
  attendanceRate: number;
  isReady: boolean;
}

const AttendanceContext = createContext<AttendanceContextValue | undefined>(undefined);

const defaultStudents: Student[] = [
  {
    id: 'stu-001',
    firstName: 'Avery',
    lastName: 'Johnson',
    grade: '10',
    email: 'avery.johnson@example.edu',
    guardianName: 'Morgan Johnson',
    guardianPhone: '+1 (555) 010-1001',
    enrollmentDate: '2022-08-15',
    isActive: true,
  },
  {
    id: 'stu-002',
    firstName: 'Liam',
    lastName: 'Chen',
    grade: '11',
    email: 'liam.chen@example.edu',
    guardianName: 'Kai Chen',
    guardianPhone: '+1 (555) 010-1002',
    enrollmentDate: '2021-09-01',
    isActive: true,
  },
  {
    id: 'stu-003',
    firstName: 'Sofia',
    lastName: 'Martinez',
    grade: '12',
    email: 'sofia.martinez@example.edu',
    guardianName: 'Elena Martinez',
    guardianPhone: '+1 (555) 010-1003',
    enrollmentDate: '2020-08-20',
    isActive: true,
  },
];

const defaultRecords: AttendanceRecord[] = [
  {
    id: 'rec-001',
    studentId: 'stu-001',
    date: new Date().toISOString().slice(0, 10),
    status: 'Present',
    note: 'On time',
    recordedAt: new Date().toISOString(),
  },
  {
    id: 'rec-002',
    studentId: 'stu-002',
    date: new Date().toISOString().slice(0, 10),
    status: 'Late',
    note: 'Bus delay',
    recordedAt: new Date().toISOString(),
  },
];

function persistToStorage<T>(key: string, value: T) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function readFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  const item = window.localStorage.getItem(key);
  if (!item) return fallback;
  try {
    return JSON.parse(item) as T;
  } catch (error) {
    console.error('Failed to parse stored data', error);
    return fallback;
  }
}

export function AttendanceProvider({ children }: { children: React.ReactNode }) {
  const [students, setStudents] = useState<Student[]>(defaultStudents);
  const [records, setRecords] = useState<AttendanceRecord[]>(defaultRecords);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const storedStudents = readFromStorage(STUDENT_STORAGE_KEY, defaultStudents);
    const storedRecords = readFromStorage(RECORD_STORAGE_KEY, defaultRecords);
    setStudents(storedStudents);
    setRecords(storedRecords);
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    persistToStorage(STUDENT_STORAGE_KEY, students);
  }, [students, isReady]);

  useEffect(() => {
    if (!isReady) return;
    persistToStorage(RECORD_STORAGE_KEY, records);
  }, [records, isReady]);

  const addStudent = (student: Omit<Student, 'id'>) => {
    setStudents((prev) => [
      {
        ...student,
        id: crypto.randomUUID(),
        enrollmentDate: student.enrollmentDate || new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
  };

  const updateStudent = (id: string, updates: Partial<Student>) => {
    setStudents((prev) => prev.map((student) => (student.id === id ? { ...student, ...updates } : student)));
  };

  const toggleStudentActiveState = (id: string, isActive: boolean) => {
    updateStudent(id, { isActive });
  };

  const recordAttendance = ({ studentId, date, status, note }: {
    studentId: string;
    date: string;
    status: AttendanceStatus;
    note?: string;
  }) => {
    setRecords((prev) => {
      const existingForDay = prev.filter((entry) => entry.studentId === studentId && entry.date === date);
      const filtered = prev.filter((entry) => !(entry.studentId === studentId && entry.date === date));
      const newRecord: AttendanceRecord = {
        id: existingForDay[0]?.id ?? crypto.randomUUID(),
        studentId,
        date,
        status,
        note,
        recordedAt: new Date().toISOString(),
      };
      return [newRecord, ...filtered];
    });
  };

  const deleteAttendanceRecord = (recordId: string) => {
    setRecords((prev) => prev.filter((record) => record.id !== recordId));
  };

  const getStudentById = (id: string) => students.find((student) => student.id === id);

  const summaries = useMemo<AttendanceSummaryItem[]>(() => {
    return students.map((student) => {
      const studentRecords = records.filter((record) => record.studentId === student.id);
      const accumulator = studentRecords.reduce(
        (acc, record) => {
          acc[record.status.toLowerCase() as 'present' | 'absent' | 'late' | 'excused'] += 1;
          acc.total += 1;
          return acc;
        },
        { present: 0, absent: 0, late: 0, excused: 0, total: 0 }
      );
      const attendanceRate = accumulator.total > 0 ? Math.round((accumulator.present / accumulator.total) * 100) : 100;

      return {
        studentId: student.id,
        studentName: `${student.firstName} ${student.lastName}`,
        present: accumulator.present,
        absent: accumulator.absent,
        late: accumulator.late,
        excused: accumulator.excused,
        total: accumulator.total,
        attendanceRate,
      };
    });
  }, [students, records]);

  const attendanceRate = useMemo(() => {
    const total = summaries.reduce((sum, item) => sum + item.total, 0);
    const present = summaries.reduce((sum, item) => sum + item.present, 0);
    if (total === 0) return 100;
    return Math.round((present / total) * 100);
  }, [summaries]);

  const value: AttendanceContextValue = {
    students,
    records,
    selectedDate,
    setSelectedDate,
    addStudent,
    updateStudent,
    toggleStudentActiveState,
    recordAttendance,
    deleteAttendanceRecord,
    getStudentById,
    summaries,
    attendanceRate,
    isReady,
  };

  return <AttendanceContext.Provider value={value}>{children}</AttendanceContext.Provider>;
}

export const useAttendance = () => {
  const context = useContext(AttendanceContext);
  if (!context) {
    throw new Error('useAttendance must be used within an AttendanceProvider');
  }
  return context;
};
