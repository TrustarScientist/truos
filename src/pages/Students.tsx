import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, serverTimestamp, getDocs, doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { Users, GraduationCap, Award } from 'lucide-react';

export function Students() {
  const [students, setStudents] = useState<any[]>([]);
  const [cohorts, setCohorts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAssign, setShowAssign] = useState(false);

  // Form State
  const [userId, setUserId] = useState(''); // Would typically be a dropdown of users or just a manual input for MVP
  const [studentName, setStudentName] = useState('');
  const [selectedCohort, setSelectedCohort] = useState('');

  useEffect(() => {
    // Fetch Cohorts
    getDocs(collection(db, 'cohorts')).then(snap => {
      setCohorts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const q = query(collection(db, 'students'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAssignStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCohort) return alert("Select a cohort");
    
    try {
      // Create student record
      const studentData = {
        userId: userId || 'manual-entry',
        name: studentName,
        cohortId: selectedCohort,
        status: 'active',
        progress: 0,
        skillLevel: 'beginner',
        joinedAt: serverTimestamp()
      };
      await addDoc(collection(db, 'students'), studentData);
      
      // Increment cohort count
      await updateDoc(doc(db, 'cohorts', selectedCohort), {
        studentsCount: increment(1)
      });
      
      setShowAssign(false);
      setStudentName('');
      setUserId('');
    } catch (e) {
      console.error('Error assigning student:', e);
    }
  };

  const getCohortName = (cId: string) => {
    return cohorts.find(c => c.id === cId)?.name || 'Unknown Cohort';
  };

  if (loading) return <div className="p-8">Loading students...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Student Directory</h1>
        <button
          onClick={() => setShowAssign(!showAssign)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <GraduationCap className="w-5 h-5 mr-2" />
          Enroll Student
        </button>
      </div>

      {showAssign && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
          <form onSubmit={handleAssignStudent} className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <input 
              type="text" required placeholder="Student Name" 
              value={studentName} onChange={e => setStudentName(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2"
            />
            <input 
              type="text" placeholder="User ID (optional for MVP)" 
              value={userId} onChange={e => setUserId(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2"
            />
            <select 
              value={selectedCohort} onChange={e => setSelectedCohort(e.target.value)} 
              className="border border-gray-300 rounded-md px-3 py-2 bg-white" required
            >
              <option value="" disabled>Select Cohort...</option>
              {cohorts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
              Confirm Enrollment
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cohort</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {students.map((student) => (
              <tr key={student.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                      {(student.name || 'S')[0].toUpperCase()}
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{student.name}</div>
                      <div className="text-sm text-gray-500">Level: {student.skillLevel}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm text-gray-900">{getCohortName(student.cohortId)}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    student.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {student.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2" style={{maxWidth: '100px'}}>
                      <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${student.progress || 0}%` }}></div>
                    </div>
                    <span className="text-sm text-gray-500">{student.progress || 0}%</span>
                  </div>
                </td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  No students enrolled yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
