'use client';

import { useMemo, useState } from 'react';
import AddStudentDialog from '@/components/AddStudentDialog';
import StudentTable from '@/components/StudentTable';
import { useAttendance } from '@/context/AttendanceContext';
import { downloadCsv } from '@/utils/csv';

export default function StudentsPage() {
  const { students, addStudent, toggleStudentActiveState } = useAttendance();
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [showActiveOnly, setShowActiveOnly] = useState(true);

  const availableGrades = useMemo(() => {
    return Array.from(new Set(students.map((student) => student.grade))).sort();
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesSearch = `${student.firstName} ${student.lastName} ${student.email}`
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesGrade = gradeFilter === 'all' || student.grade === gradeFilter;
      const matchesStatus = showActiveOnly ? student.isActive : true;
      return matchesSearch && matchesGrade && matchesStatus;
    });
  }, [students, search, gradeFilter, showActiveOnly]);

  const exportRoster = () => {
    downloadCsv(
      `student-roster-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Student', 'Grade', 'Email', 'Guardian', 'Guardian Phone', 'Enrollment Date', 'Status'],
      filteredStudents.map((student) => [
        `${student.firstName} ${student.lastName}`,
        student.grade,
        student.email,
        student.guardianName,
        student.guardianPhone,
        new Date(student.enrollmentDate).toLocaleDateString(),
        student.isActive ? 'Active' : 'Archived',
      ])
    );
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm">
        <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Student Registry</h1>
            <p className="text-sm text-slate-500">Maintain accurate records for every learner in your cohort.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={exportRoster}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Export roster
            </button>
            <AddStudentDialog onCreate={addStudent} />
          </div>
        </header>

        <div className="grid gap-4 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <label className="text-sm font-medium text-slate-600">
              Search students
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name or email"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              />
            </label>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600">
              Filter by grade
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
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <input
                type="checkbox"
                checked={showActiveOnly}
                onChange={(event) => setShowActiveOnly(event.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Show active only
            </label>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <StudentTable students={filteredStudents} onToggleActive={toggleStudentActiveState} />
      </section>
    </div>
  );
}
