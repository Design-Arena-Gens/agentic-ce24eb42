'use client';

import { useMemo, useState } from 'react';
import { useAttendance } from '@/context/AttendanceContext';
import { downloadCsv } from '@/utils/csv';
import type { AttendanceRecord, AttendanceStatus } from '@/types';

const statusFilters: (AttendanceStatus | 'all')[] = ['all', 'Present', 'Absent', 'Late', 'Excused'];

export default function ReportsPage() {
  const { students, records, deleteAttendanceRecord } = useAttendance();
  const [statusFilter, setStatusFilter] = useState<(AttendanceStatus | 'all')>('all');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const availableGrades = useMemo(
    () => Array.from(new Set(students.map((student) => student.grade))).sort(),
    [students]
  );

  type DecoratedRecord = AttendanceRecord & { studentName: string; grade: string };

  const decoratedRecords = useMemo<DecoratedRecord[]>(() => {
    return records
      .map((record) => {
        const student = students.find((item) => item.id === record.studentId);
        return {
          ...record,
          studentName: student ? `${student.firstName} ${student.lastName}` : 'Unknown student',
          grade: student?.grade ?? 'N/A',
        } satisfies DecoratedRecord;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [records, students]);

  const filteredRecords = useMemo(() => {
    return decoratedRecords.filter((record) => {
      const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
      const matchesGrade = gradeFilter === 'all' || record.grade === gradeFilter;
      const matchesSearch = record.studentName.toLowerCase().includes(search.toLowerCase());
      const isAfterStart = startDate ? record.date >= startDate : true;
      const isBeforeEnd = endDate ? record.date <= endDate : true;
      return matchesStatus && matchesGrade && matchesSearch && isAfterStart && isBeforeEnd;
    });
  }, [decoratedRecords, statusFilter, gradeFilter, search, startDate, endDate]);

  const exportReport = () => {
    downloadCsv(
      `attendance-report-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Date', 'Student', 'Grade', 'Status', 'Note', 'Recorded At'],
      filteredRecords.map((record) => [
        record.date,
        record.studentName,
        record.grade,
        record.status,
        record.note ?? '',
        new Date(record.recordedAt).toLocaleString(),
      ])
    );
  };

  const groupedByDate = useMemo(() => {
    const groups = new Map<string, DecoratedRecord[]>();
    filteredRecords.forEach((record) => {
      const existing = groups.get(record.date) ?? [];
      existing.push(record);
      groups.set(record.date, existing);
    });
    return Array.from(groups.entries()).sort((a, b) => (a[0] > b[0] ? -1 : 1));
  }, [filteredRecords]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm">
        <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Attendance Reports</h1>
            <p className="text-sm text-slate-500">Audit-ready records with filters and exports.</p>
          </div>
          <button
            type="button"
            onClick={exportReport}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-brand-700"
          >
            Export CSV
          </button>
        </header>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <label className="text-sm font-medium text-slate-600">
            Search student
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </label>
          <label className="text-sm font-medium text-slate-600">
            Status
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as AttendanceStatus | 'all')}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            >
              {statusFilters.map((status) => (
                <option key={status} value={status}>
                  {status === 'all' ? 'All statuses' : status}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-600">
            Grade
            <select
              value={gradeFilter}
              onChange={(event) => setGradeFilter(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            >
              <option value="all">All grades</option>
              {availableGrades.map((grade) => (
                <option key={grade} value={grade}>
                  Grade {grade}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-sm font-medium text-slate-600">
              From
              <input
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              />
            </label>
            <label className="text-sm font-medium text-slate-600">
              To
              <input
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              />
            </label>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        {groupedByDate.length === 0 ? (
          <div className="rounded-2xl bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
            No attendance records match your filters.
          </div>
        ) : (
          groupedByDate.map(([date, dayRecords]) => (
            <article key={date} className="rounded-2xl bg-white p-6 shadow-sm">
              <header className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {new Date(date).toLocaleDateString(undefined, {
                      weekday: 'long',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </h2>
                  <p className="text-xs text-slate-500">{dayRecords.length} entries</p>
                </div>
              </header>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50">
                    <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Grade</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Note</th>
                      <th className="px-4 py-3">Recorded</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dayRecords.map((record) => (
                      <tr key={record.id} className="hover:bg-slate-50">
                        <td className="px-4 py-4 font-semibold text-slate-900">{record.studentName}</td>
                        <td className="px-4 py-4 text-slate-600">Grade {record.grade}</td>
                        <td className="px-4 py-4">
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                            {record.status}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-slate-600">{record.note || '—'}</td>
                        <td className="px-4 py-4 text-slate-600">
                          {new Date(record.recordedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="px-4 py-4">
                          <button
                            type="button"
                            onClick={() => deleteAttendanceRecord(record.id)}
                            className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
