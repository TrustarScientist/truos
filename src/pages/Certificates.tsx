import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, setDoc, getDoc, updateDoc, increment, serverTimestamp, query, where } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { FileBadge, Award, Download, CheckCircle } from 'lucide-react';
import { useAuth } from '@/src/features/auth/useAuth';

export function Certificates() {
  const { user, userData } = useAuth();
  const [studentships, setStudentships] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCompletedCohorts() {
      if (!user) return;
      try {
        // Fetch student records for this user strictly, satisfying security rules
        const q = query(
          collection(db, 'students'), 
          where('userId', '==', user.uid),
          where('status', '==', 'completed')
        );
        const snap = await getDocs(q);
        const myEnrollments = snap.docs.map(d => ({ id: d.id, ...d.data() }));

        // Map cohort details
        const enriched = await Promise.all(myEnrollments.map(async (enr: any) => {
          const cRef = doc(db, 'cohorts', enr.cohortId);
          const cSnap = await getDoc(cRef);
          return { ...enr, cohort: cSnap.exists() ? cSnap.data() : { name: 'Unknown Program' } };
        }));

        setStudentships(enriched);
      } catch (e) {
        console.error('Failed to fetch certificates:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchCompletedCohorts();
  }, [user]);

  if (loading) return <div className="p-8 text-center text-gray-500">Scanning your achievements...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Your Certificates</h1>
      </div>

      {studentships.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-xl shadow-sm border border-dashed border-gray-300">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-50 rounded-full mb-4">
            <Award className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">No certificates yet</h3>
          <p className="mt-1 text-sm text-gray-500">Complete your active cohorts to earn and unlock verifiable certificates.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {studentships.map(enrollment => (
            <div key={enrollment.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative group">
              <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-700 flex items-center justify-center p-6 relative overflow-hidden">
                <div className="absolute opacity-10 right-[-20%] bottom-[-50%] transform rotate-12 scale-150">
                  <FileBadge className="w-64 h-64 text-white" />
                </div>
                <div className="relative z-10 text-center">
                  <h3 className="text-2xl font-black text-white px-2 uppercase tracking-widest opacity-90">Certificate of Completion</h3>
                </div>
              </div>
              <div className="p-6 text-center border-b border-gray-100 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-50 to-white">
                <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">This certifies that</p>
                <p className="text-xl font-bold text-gray-900 mb-2 font-serif">{userData?.name || 'Student'}</p>
                <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">has successfully completed the</p>
                <p className="text-lg font-medium text-blue-800">{enrollment.cohort.name}</p>
                <p className="text-sm text-gray-500 mt-4">Issued: {new Date(enrollment.joinedAt?.toDate?.() || Date.now()).toLocaleDateString()}</p>
              </div>
              <div className="bg-gray-50 p-4 flex justify-between items-center group-hover:bg-blue-50 transition-colors">
                <span className="flex items-center text-sm font-medium text-green-600">
                  <CheckCircle className="w-4 h-4 mr-1.5" /> Verified
                </span>
                <button className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors">
                  <Download className="w-4 h-4 mr-1.5" /> Download PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
