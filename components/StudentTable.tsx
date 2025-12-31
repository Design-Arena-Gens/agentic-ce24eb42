'use client';

import { Student } from '@/types';

interface StudentTableProps {
  students: Student[];
  onToggleActive: (studentId: string, isActive: boolean) => void;
}

export default function StudentTable({ students, onToggleActive }: StudentTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Student</th>
            <th className="px-4 py-3">Grade</th>
            <th className="px-4 py-3">Enrollment</th>
            <th className="px-4 py-3">Guardian</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {students.map((student) => (
            <tr key={student.id} className="hover:bg-slate-50">
              <td className="px-4 py-4">
                <div className="font-semibold text-slate-900">{student.firstName} {student.lastName}</div>
                <div className="text-xs text-slate-500">{student.email}</div>
              </td>
              <td className="px-4 py-4 text-slate-600">{student.grade}</td>
              <td className="px-4 py-4 text-slate-600">{new Date(student.enrollmentDate).toLocaleDateString()}</td>
              <td className="px-4 py-4 text-slate-600">
                <div>{student.guardianName}</div>
                <div className="text-xs text-slate-500">{student.guardianPhone}</div>
              </td>
              <td className="px-4 py-4">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
                    student.isActive
                      ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                      : 'bg-slate-100 text-slate-500 ring-slate-300'
                  }`}
                >
                  {student.isActive ? 'Active' : 'Archived'}
                </span>
              </td>
              <td className="px-4 py-4">
                <button
                  type="button"
                  onClick={() => onToggleActive(student.id, !student.isActive)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  {student.isActive ? 'Archive' : 'Restore'}
                </button>
              </td>
            </tr>
          ))}
          {students.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-6 text-center text-sm text-slate-500">
                No students match your filters.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
