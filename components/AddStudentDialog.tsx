'use client';

import { FormEvent, useState } from 'react';
import { Student } from '@/types';

interface AddStudentDialogProps {
  onCreate: (student: Omit<Student, 'id'>) => void;
}

const emptyForm: Omit<Student, 'id'> = {
  firstName: '',
  lastName: '',
  grade: '',
  email: '',
  guardianName: '',
  guardianPhone: '',
  enrollmentDate: new Date().toISOString().slice(0, 10),
  isActive: true,
};

export default function AddStudentDialog({ onCreate }: AddStudentDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<Omit<Student, 'id'>>({ ...emptyForm });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onCreate(form);
    setForm({ ...emptyForm, enrollmentDate: new Date().toISOString().slice(0, 10) });
    setIsOpen(false);
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-brand-700"
      >
        Add Student
      </button>

      {isOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <header className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Register New Student</h2>
                <p className="text-sm text-slate-500">Capture baseline details to begin tracking attendance.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-full p-2 text-slate-400 hover:bg-slate-100"
              >
                <span className="sr-only">Close dialog</span>
                X
              </button>
            </header>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-600">
                  First name
                  <input
                    required
                    value={form.firstName}
                    onChange={(event) => setForm((prev) => ({ ...prev, firstName: event.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                </label>
                <label className="text-sm font-medium text-slate-600">
                  Last name
                  <input
                    required
                    value={form.lastName}
                    onChange={(event) => setForm((prev) => ({ ...prev, lastName: event.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-600">
                  Grade / Class
                  <input
                    required
                    value={form.grade}
                    onChange={(event) => setForm((prev) => ({ ...prev, grade: event.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                </label>
                <label className="text-sm font-medium text-slate-600">
                  Enrollment date
                  <input
                    type="date"
                    required
                    value={form.enrollmentDate}
                    onChange={(event) => setForm((prev) => ({ ...prev, enrollmentDate: event.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                </label>
              </div>
              <label className="block text-sm font-medium text-slate-600">
                Email address
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-600">
                  Guardian name
                  <input
                    required
                    value={form.guardianName}
                    onChange={(event) => setForm((prev) => ({ ...prev, guardianName: event.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                </label>
                <label className="text-sm font-medium text-slate-600">
                  Guardian phone
                  <input
                    required
                    value={form.guardianPhone}
                    onChange={(event) => setForm((prev) => ({ ...prev, guardianPhone: event.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                </label>
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(event) => setForm((prev) => ({ ...prev, isActive: event.target.checked }))}
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  Active enrollment
                </label>
                <div className="space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-brand-700"
                  >
                    Save student
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
