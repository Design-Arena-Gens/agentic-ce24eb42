'use client';

import { useMemo, useState } from 'react';
import { useAttendance } from '@/context/AttendanceContext';
import type { AttendanceStatus } from '@/types';

const statuses: AttendanceStatus[] = ['Present', 'Absent', 'Late', 'Excused'];

export default function AttendancePage() {
  const { students, records, selectedDate, setSelectedDate, recordAttendance } = useAttendance();
  const [gradeFilter, setGradeFilter] = useState('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const todaysRecords = useMemo(() => {
    return records.filter((record) => record.date === selectedDate);
  }, [records, selectedDate]);

  const availableGrades = useMemo(
    () => Array.from(new Set(students.map((student) => student.grade))).sort(),
    [students]
  );

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesGrade = gradeFilter === 'all' || student.grade === gradeFilter;
      return student.isActive && matchesGrade;
    });
  }, [students, gradeFilter]);

  const getStatus = (studentId: string) => {
    const entry = todaysRecords.find((record) => record.studentId === studentId);
    return entry?.status;
  };

  const getNote = (studentId: string) => {
    const draft = noteDrafts[studentId];
    if (draft !== undefined) return draft;
    const entry = todaysRecords.find((record) => record.studentId === studentId);
    return entry?.note ?? '';
  };

  const handleSubmit = (studentId: string, status: AttendanceStatus) => {
    recordAttendance({
      studentId,
      date: selectedDate,
      status,
      note: noteDrafts[studentId],
    });
    setNoteDrafts((prev) => {
      const next = { ...prev };
      delete next[studentId];
      return next;
    });
  };

  const markAll = (status: AttendanceStatus) => {
    filteredStudents.forEach((student) => {
      recordAttendance({
        studentId: student.id,
        date: selectedDate,
        status,
      });
    });
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm">
        <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Daily Attendance</h1>
            <p className="text-sm text-slate-500">Capture period-level attendance and streamline reporting.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm font-medium text-slate-600">
              Date
              <input
                type="date"
                value={selectedDate}
                onChange={(event) => setSelectedDate(event.target.value)}
                className="ml-2 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              />
            </label>
            <label className="text-sm font-medium text-slate-600">
              Grade
              <select
                value={gradeFilter}
                onChange={(event) => setGradeFilter(event.target.value)}
                className="ml-2 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              >
                <option value="all">All</option>
                {availableGrades.map((grade) => (
                  <option key={grade} value={grade}>
                    Grade {grade}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </header>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Quick actions:</span>
          {statuses.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => markAll(status)}
              className="rounded-full border border-slate-200 px-3 py-1 font-semibold text-slate-600 hover:bg-slate-100"
            >
              Mark all {status.toLowerCase()}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Notes</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map((student) => {
                const currentStatus = getStatus(student.id);
                return (
                  <tr key={student.id} className="hover:bg-slate-50">
                    <td className="px-4 py-4">
                      <div className="font-semibold text-slate-900">{student.firstName} {student.lastName}</div>
                      <div className="text-xs text-slate-500">Grade {student.grade}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        {statuses.map((status) => (
                          <button
                            key={status}
                            type="button"
                            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                              currentStatus === status
                                ? 'bg-brand-600 text-white shadow'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                            onClick={() => handleSubmit(student.id, status)}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <input
                        value={getNote(student.id)}
                        onChange={(event) =>
                          setNoteDrafts((prev) => ({ ...prev, [student.id]: event.target.value }))
                        }
                        placeholder="Optional note"
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => handleSubmit(student.id, currentStatus ?? 'Present')}
                        className="rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-brand-700"
                      >
                        Save
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-sm text-slate-500">
                    No students available for the selected filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
