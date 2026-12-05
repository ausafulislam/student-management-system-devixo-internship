import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import { AuthProvider } from '@/context/AuthContext'
import AdminRoute from '@/routes/AdminRoute'
import StudentRoute from '@/routes/StudentRoute'
import RoleRedirect from '@/routes/RoleRedirect'
import { AppLayout } from '@/components/layout/AppLayout'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import Students from '@/pages/Students'
import AddStudent from '@/pages/AddStudent'
import EditStudent from '@/pages/EditStudent'
import StudentDetails from '@/pages/StudentDetails'
import StudentDashboard from '@/pages/StudentDashboard'
import StudentProfile from '@/pages/StudentProfile'
import AdminClasses from '@/pages/AdminClasses'
import StudentClass from '@/pages/StudentClass'
import AdminTimetable from '@/pages/AdminTimetable'
import StudentTimetable from '@/pages/StudentTimetable'
import AdminAttendance from '@/pages/AdminAttendance'
import StudentAttendance from '@/pages/StudentAttendance'
import StudentIdCard from '@/pages/StudentIdCard'
import NotFound from '@/pages/NotFound'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<RoleRedirect />} />

          {/* Admin Portal */}
          <Route element={<AdminRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/admin/dashboard" element={<Dashboard />} />
              <Route path="/admin/students" element={<Students />} />
              <Route path="/admin/students/add" element={<AddStudent />} />
              <Route path="/admin/students/:id" element={<StudentDetails />} />
              <Route path="/admin/students/:id/edit" element={<EditStudent />} />
              <Route path="/admin/classes" element={<AdminClasses />} />
              <Route path="/admin/timetable" element={<AdminTimetable />} />
              <Route path="/admin/attendance" element={<AdminAttendance />} />
            </Route>
          </Route>

          {/* Student Portal */}
          <Route element={<StudentRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/student/dashboard" element={<StudentDashboard />} />
              <Route path="/student/profile" element={<StudentProfile />} />
              <Route path="/student/class" element={<StudentClass />} />
              <Route path="/student/timetable" element={<StudentTimetable />} />
              <Route path="/student/attendance" element={<StudentAttendance />} />
              <Route path="/student/id-card" element={<StudentIdCard />} />
            </Route>
          </Route>

          {/* Legacy admin route redirects */}
          <Route path="/students" element={<Navigate to="/admin/students" replace />} />
          <Route path="/students/add" element={<Navigate to="/admin/students/add" replace />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="bottom-right" richColors />
    </AuthProvider>
  )
}

export default App
