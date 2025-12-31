'use client';

import { AttendanceProvider } from '@/context/AttendanceContext';

export default function Providers({ children }: { children: React.ReactNode }) {
  return <AttendanceProvider>{children}</AttendanceProvider>;
}
