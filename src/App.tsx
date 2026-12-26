import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ToastContainer } from './components/common/ToastContainer';
import { Navbar } from './components/layout/Navbar';
import { QueueItem } from './types/index';

// Auth Views
import { LoginView } from './views/auth/LoginView';
import { RegisterView } from './views/auth/RegisterView';
import { ForgotPasswordView } from './views/auth/ForgotPasswordView';

// Patient Views
import { PatientDashboardView } from './views/patient/PatientDashboardView';
import { BookAppointmentView } from './views/patient/BookAppointmentView';
import { MyAppointmentsView } from './views/patient/MyAppointmentsView';
import { PatientQueueView } from './views/patient/PatientQueueView';
import { PatientConsultationsView } from './views/patient/PatientConsultationsView';
import { PatientProfileView } from './views/patient/PatientProfileView';

// Doctor Views
import { DoctorDashboardView } from './views/doctor/DoctorDashboardView';
import { DoctorQueueView } from './views/doctor/DoctorQueueView';
import { DoctorConsultationRoomView } from './views/doctor/DoctorConsultationRoomView';
import { DoctorAppointmentsView } from './views/doctor/DoctorAppointmentsView';
import { DoctorPatientsView } from './views/doctor/DoctorPatientsView';
import { DoctorProfileView } from './views/doctor/DoctorProfileView';
import { DoctorResearchView } from './views/doctor/DoctorResearchView';

// Admin Views
import { AdminDashboardView } from './views/admin/AdminDashboardView';
import { AdminQueueView } from './views/admin/AdminQueueView';
import { AdminAppointmentsView } from './views/admin/AdminAppointmentsView';
import { AdminPatientsView } from './views/admin/AdminPatientsView';
import { AdminDoctorsView } from './views/admin/AdminDoctorsView';
import { AdminSchedulesView } from './views/admin/AdminSchedulesView';
import { AdminReportsView } from './views/admin/AdminReportsView';
import { AdminAuditLogsView } from './views/admin/AdminAuditLogsView';
import { AdminSettingsView } from './views/admin/AdminSettingsView';
import { AdminBillingView } from './views/admin/AdminBillingView';
import { AdminPharmacyView } from './views/admin/AdminPharmacyView';
import { AdminLabWorkbenchView } from './views/admin/AdminLabWorkbenchView';
import { AdminSmsDispatcherView } from './views/admin/AdminSmsDispatcherView';
import { TelemedicineRoomView } from './views/telemedicine/TelemedicineRoomView';

// Display Views
import { PublicQueueTvView } from './views/display/PublicQueueTvView';

import { Heart, Stethoscope, Shield, ArrowRight } from 'lucide-react';

export type SystemType = 'patient' | 'doctor' | 'admin';

const detectInitialSystem = (): SystemType => {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path.includes('doctor') || hash.includes('doctor')) return 'doctor';
  if (path.includes('admin') || hash.includes('admin')) return 'admin';
  return 'patient';
};

const AppContent: React.FC = () => {
  const { user, role, isLoading, quickSwitch } = useAuth();

  // Active isolated system: 'patient' | 'doctor' | 'admin'
  const [activeSystem, setActiveSystem] = useState<SystemType>(detectInitialSystem);

  // Auth flow view
  const [authView, setAuthView] = useState<'login' | 'register' | 'forgot-password'>('login');

  // Sync system based on user role when logged in
  useEffect(() => {
    if (user && role) {
      if (role === 'PATIENT') {
        setActiveSystem('patient');
        if (currentView.startsWith('doctor') || currentView.startsWith('admin')) {
          setCurrentView('patient-dashboard');
        }
      } else if (role === 'DOCTOR') {
        setActiveSystem('doctor');
        if (currentView.startsWith('patient') || currentView.startsWith('admin')) {
          setCurrentView('doctor-dashboard');
        }
      } else if (role === 'ADMIN') {
        setActiveSystem('admin');
        if (currentView.startsWith('patient') || currentView.startsWith('doctor')) {
          setCurrentView('admin-dashboard');
        }
      }
    }
  }, [user, role]);

  // Main application view inside the active system
  const [currentView, setCurrentView] = useState<string>(() => {
    const hash = window.location.hash.toLowerCase();
    if (hash.includes('tv')) return 'tv-display';
    
    const sys = detectInitialSystem();
    if (sys === 'patient') return 'patient-dashboard';
    if (sys === 'doctor') return 'doctor-dashboard';
    return 'admin-dashboard';
  });

  // State shared for doctor consultation room
  const [selectedQueueItem, setSelectedQueueItem] = useState<QueueItem | null>(null);

  // Synchronize browser history / URL path
  const handleSelectSystem = async (system: SystemType) => {
    setActiveSystem(system);
    localStorage.setItem('mq_active_system', system);

    // Update URL path seamlessly
    try {
      window.history.pushState(null, '', `/${system}`);
    } catch {
      // ignore
    }

    // Set default initial view for the selected isolated system
    if (system === 'patient') {
      setCurrentView('patient-dashboard');
      if (role !== 'PATIENT') {
        await quickSwitch('PATIENT');
      }
    } else if (system === 'doctor') {
      setCurrentView('doctor-dashboard');
      if (role !== 'DOCTOR') {
        await quickSwitch('DOCTOR');
      }
    } else if (system === 'admin') {
      setCurrentView('admin-dashboard');
      if (role !== 'ADMIN') {
        await quickSwitch('ADMIN');
      }
    }
  };

  // Listen to browser Back / Forward buttons for URL synchronization
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      if ((path.includes('doctor') || hash.includes('doctor')) && activeSystem !== 'doctor') {
        handleSelectSystem('doctor');
      } else if ((path.includes('admin') || hash.includes('admin')) && activeSystem !== 'admin') {
        handleSelectSystem('admin');
      } else if ((path.includes('patient') || hash.includes('patient')) && activeSystem !== 'patient') {
        handleSelectSystem('patient');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [activeSystem]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white p-4">
        <div className="w-12 h-12 rounded-2xl bg-[#19449b] flex items-center justify-center font-bold text-lg animate-bounce mb-4 shadow-lg shadow-blue-500/30">
          MMC
        </div>
        <p className="text-sm font-semibold tracking-wide text-slate-300">
          Initializing Makati Medical Center Systems...
        </p>
      </div>
    );
  }

  // 1. ISOLATED SYSTEM AUTHENTICATION
  // If the user is unauthenticated or the authenticated role does not match the active system
  const systemRoleMismatch =
    (activeSystem === 'patient' && role !== 'PATIENT') ||
    (activeSystem === 'doctor' && role !== 'DOCTOR') ||
    (activeSystem === 'admin' && role !== 'ADMIN');

  if (!user || systemRoleMismatch) {
    return (
      <div className="min-h-screen flex flex-col justify-between relative overflow-hidden">
        {/* Full Screen Background Image */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/assets/aistudio/image_b525445c.png" 
            alt="Hospital Background" 
            className="w-full h-full object-cover opacity-60"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-white/10 backdrop-blur-[2px]" />
        </div>

        <ToastContainer />
        
        <header className="relative z-30 border-b border-slate-200/50 bg-white/70 backdrop-blur-md sticky top-0 shadow-2xs">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            {/* System Branding */}
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center overflow-hidden bg-[#19449b] shadow-sm ring-1 ring-slate-200">
                <img 
                  src="/assets/aistudio/channels4_profile_ec4d2984.jpg" 
                  alt="Makati Medical Center Logo" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <span className="font-bold text-base text-slate-900 tracking-tight">Makati Medical Center</span>
                <span className="text-[10px] text-slate-500 font-semibold block -mt-1 uppercase">
                  Hospital Management System
                </span>
              </div>
            </div>

            {/* Auth Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAuthView(authView === 'register' ? 'login' : 'register')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  authView === 'register'
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white/80 hover:shadow-sm'
                }`}
              >
                {authView === 'register' ? 'Sign In' : 'Patient Registration'}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 relative z-10 flex flex-col overflow-y-auto">
          {authView === 'login' && (
            <LoginView
              onNavigate={setAuthView}
              targetSystem={activeSystem}
              onSelectSystem={handleSelectSystem}
            />
          )}
          {authView === 'register' && (
            <div className="py-8 px-4 flex-1 flex flex-col justify-center">
              <RegisterView onNavigate={setAuthView} />
            </div>
          )}
          {authView === 'forgot-password' && (
            <div className="py-8 px-4 flex-1 flex flex-col justify-center">
              <ForgotPasswordView onNavigate={setAuthView} />
            </div>
          )}
        </main>
      </div>
    );
  }

  // 2. ISOLATED SYSTEM ACTIVE INTERFACE
  return (
    <div className="min-h-screen bg-slate-100/70 flex flex-col justify-between">
      <ToastContainer />

      {/* Public Waiting Hall TV Mode Fullscreen Overlay */}
      {currentView === 'tv-display' && (
        <PublicQueueTvView onClose={() => setCurrentView(`${activeSystem}-dashboard`)} />
      )}

      <Navbar
        currentView={currentView}
        onNavigate={setCurrentView}
        currentSystem={activeSystem}
        onSwitchSystem={handleSelectSystem}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* PATIENT SYSTEM VIEWS */}
        {activeSystem === 'patient' && (
          <>
            {currentView === 'patient-dashboard' && (
              <PatientDashboardView onNavigate={setCurrentView} />
            )}
            {currentView === 'patient-book' && (
              <BookAppointmentView onNavigate={setCurrentView} />
            )}
            {currentView === 'patient-appointments' && (
              <MyAppointmentsView onNavigate={setCurrentView} />
            )}
            {currentView === 'patient-queue' && (
              <PatientQueueView onNavigate={setCurrentView} />
            )}
            {currentView === 'patient-consultations' && (
              <PatientConsultationsView />
            )}
            {currentView === 'patient-profile' && (
              <PatientProfileView />
            )}
            {currentView === 'patient-telemed' && (
              <TelemedicineRoomView
                userRole="PATIENT"
                onLeaveCall={() => setCurrentView('patient-dashboard')}
              />
            )}
          </>
        )}

        {/* DOCTOR SYSTEM VIEWS */}
        {activeSystem === 'doctor' && (
          <>
            {currentView === 'doctor-dashboard' && (
              <DoctorDashboardView
                onNavigate={setCurrentView}
                onSelectQueueItem={(item) => setSelectedQueueItem(item)}
              />
            )}
            {currentView === 'doctor-queue' && (
              <DoctorQueueView
                onNavigate={setCurrentView}
                onSelectQueueItem={(item) => setSelectedQueueItem(item)}
              />
            )}
            {currentView === 'doctor-consultation-room' && (
              <DoctorConsultationRoomView
                queueItem={selectedQueueItem}
                onNavigate={setCurrentView}
              />
            )}
            {currentView === 'doctor-telemed' && (
              <TelemedicineRoomView
                userRole="DOCTOR"
                onLeaveCall={() => setCurrentView('doctor-dashboard')}
              />
            )}
            {currentView === 'doctor-appointments' && (
              <DoctorAppointmentsView />
            )}
            {currentView === 'doctor-patients' && (
              <DoctorPatientsView />
            )}
            {currentView === 'doctor-profile' && (
              <DoctorProfileView />
            )}
            {currentView === 'doctor-research' && (
              <DoctorResearchView />
            )}
          </>
        )}

        {/* ADMIN SYSTEM VIEWS */}
        {activeSystem === 'admin' && (
          <>
            {currentView === 'admin-dashboard' && (
              <AdminDashboardView onNavigate={setCurrentView} />
            )}
            {currentView === 'admin-queue' && (
              <AdminQueueView />
            )}
            {currentView === 'admin-appointments' && (
              <AdminAppointmentsView />
            )}
            {currentView === 'admin-patients' && (
              <AdminPatientsView />
            )}
            {currentView === 'admin-doctors' && (
              <AdminDoctorsView />
            )}
            {currentView === 'admin-schedules' && (
              <AdminSchedulesView />
            )}
            {currentView === 'admin-billing' && (
              <AdminBillingView />
            )}
            {currentView === 'admin-pharmacy' && (
              <AdminPharmacyView />
            )}
            {currentView === 'admin-labtech' && (
              <AdminLabWorkbenchView />
            )}
            {currentView === 'admin-sms' && (
              <AdminSmsDispatcherView />
            )}
            {currentView === 'admin-reports' && (
              <AdminReportsView />
            )}
            {currentView === 'admin-audit-logs' && (
              <AdminAuditLogsView />
            )}
            {currentView === 'admin-settings' && (
              <AdminSettingsView />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full animate-ping ${
                activeSystem === 'patient'
                  ? 'bg-blue-500'
                  : activeSystem === 'doctor'
                  ? 'bg-indigo-500'
                  : 'bg-slate-500'
              }`}
            />
            <span className="font-semibold text-slate-700">
              {activeSystem === 'patient' && 'Built by Makati Medical Center — Patient Portal Active'}
              {activeSystem === 'doctor' && 'Built by Makati Medical Center — Physician Clinical Workstation Active'}
              {activeSystem === 'admin' && 'Built by Makati Medical Center — Hospital Administration Console Active'}
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span>Makati Medical Center • Support: +63 917 999 8888</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <AppContent />
      </NotificationProvider>
    </AuthProvider>
  );
}
