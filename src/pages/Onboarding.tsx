import React, { useState } from 'react';
import { useAuth } from '@/src/features/auth/useAuth';
import { GraduationCap, Users, Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Onboarding() {
  const { completeRegistration, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSelectRole = async (role: 'student' | 'parent' | 'org_admin') => {
    setLoading(true);
    try {
      await completeRegistration(role);
      navigate('/');
    } catch (e) {
      console.error("Failed to register:", e);
      alert("Failed to complete setup. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl text-center">
        <h2 className="mt-6 text-3xl font-extrabold text-gray-900 tracking-tight">
          Welcome to Trustar, {user?.displayName?.split(' ')[0] || 'User'}!
        </h2>
        <p className="mt-2 text-lg text-gray-600">
          To customize your experience, please tell us how you'll be using the platform.
        </p>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-4xl">
        <div className="bg-white py-8 px-4 shadow-sm sm:rounded-2xl sm:px-10 border border-gray-100 flex flex-col md:flex-row gap-6 justify-center">
          
          <button 
            disabled={loading}
            onClick={() => handleSelectRole('student')}
            className="flex-1 flex flex-col items-center p-8 border-2 border-gray-100 rounded-xl hover:border-blue-500 hover:bg-blue-50/50 hover:shadow-md transition-all text-center group disabled:opacity-50"
          >
            <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-inner">
              <GraduationCap className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Student</h3>
            <p className="text-sm text-gray-500">I am here to learn, join cohorts, and unlock premium resources.</p>
          </button>

          <button 
            disabled={loading}
            onClick={() => handleSelectRole('parent')}
            className="flex-1 flex flex-col items-center p-8 border-2 border-gray-100 rounded-xl hover:border-green-500 hover:bg-green-50/50 hover:shadow-md transition-all text-center group disabled:opacity-50"
          >
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-inner">
              <Users className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Parent / Guardian</h3>
            <p className="text-sm text-gray-500">I am opening an account to register, manage, and monitor my child's progress.</p>
          </button>

          <button 
            disabled={loading}
            onClick={() => handleSelectRole('org_admin')}
            className="flex-1 flex flex-col items-center p-8 border-2 border-gray-100 rounded-xl hover:border-purple-500 hover:bg-purple-50/50 hover:shadow-md transition-all text-center group disabled:opacity-50"
          >
            <div className="w-20 h-20 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-inner">
              <Building2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Organization</h3>
            <p className="text-sm text-gray-500">I am representing a School or Company to train a custom cohort.</p>
          </button>

        </div>
      </div>
    </div>
  );
}
