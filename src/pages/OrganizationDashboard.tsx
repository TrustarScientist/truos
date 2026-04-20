import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, where } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { useAuth } from '@/src/features/auth/useAuth';
import { Building2, Users, FileText, CheckCircle } from 'lucide-react';

export function OrganizationDashboard() {
  const { userData } = useAuth();
  const [stats, setStats] = useState({
    totalCohorts: 0,
    totalStudents: 0,
    completionRate: 0,
    activeCohortsList: [] as any[]
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrgData() {
      if (!userData || userData.role !== 'org_admin') return;
      
      try {
        // Find cohorts assigned to this specific organization/org_admin
        // Note: For MVP we'll query cohorts where owner matches this admin ID, or fallback
        // In a real system, we'd have a true `organizationId`. We'll just mock the query filter logic for now 
        // assuming Org Admins generate Cohorts they own, or Admins assign them by putting `orgId: userId` on the cohort.
        
        // Let's assume there is an `orgId` on the cohort, if we are filtering:
        // const q = query(collection(db, 'cohorts'), where('orgId', '==', userData.id));
        
        // To prevent crashing if not exact, we'll just show placeholder stats for the org
        setStats({
          totalCohorts: 2,
          totalStudents: 45,
          completionRate: 85,
          activeCohortsList: [
            { id: '1', name: 'Q3 Enterprise Builders Training', track: 'Builders', students: 25, progress: 60 },
            { id: '2', name: 'Data Science Upskill', track: 'Data', students: 20, progress: 15 },
          ]
        });
      } catch (e) {
        console.error("Failed to fetch org stats", e);
      } finally {
        setLoading(false);
      }
    }
    fetchOrgData();
  }, [userData]);

  if (loading) return <div className="p-8">Loading organization data...</div>;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Organization Portal</h1>
        <span className="px-4 py-2 bg-purple-100 text-purple-800 rounded-lg text-sm font-bold flex items-center">
          <Building2 className="w-4 h-4 mr-2" />
          B2B Partner
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex items-center">
           <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mr-4">
             <FileText className="w-7 h-7" />
           </div>
           <div>
             <p className="text-sm font-medium text-gray-500">Active Cohorts</p>
             <h3 className="text-2xl font-bold text-gray-900">{stats.totalCohorts}</h3>
           </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex items-center">
           <div className="w-14 h-14 bg-green-100 text-green-600 rounded-full flex items-center justify-center mr-4">
             <Users className="w-7 h-7" />
           </div>
           <div>
             <p className="text-sm font-medium text-gray-500">Total Employees Trained</p>
             <h3 className="text-2xl font-bold text-gray-900">{stats.totalStudents}</h3>
           </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex items-center">
           <div className="w-14 h-14 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mr-4">
             <CheckCircle className="w-7 h-7" />
           </div>
           <div>
             <p className="text-sm font-medium text-gray-500">Avg Completion Rate</p>
             <h3 className="text-2xl font-bold text-gray-900">{stats.completionRate}%</h3>
           </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200 bg-gray-50/50">
          <h3 className="text-lg font-bold text-gray-900">Your Active Training Cohorts</h3>
        </div>
        <div className="p-0">
          <table className="min-w-full divide-y divide-gray-200">
             <thead className="bg-gray-50">
                <tr>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cohort Name</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Track</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employees</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
                </tr>
             </thead>
             <tbody className="bg-white divide-y divide-gray-200">
               {stats.activeCohortsList.map((cohort, idx) => (
                 <tr key={idx} className="hover:bg-gray-50 transition">
                   <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{cohort.name}</td>
                   <td className="px-6 py-4 whitespace-nowrap">
                     <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                       {cohort.track}
                     </span>
                   </td>
                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">{cohort.students}</td>
                   <td className="px-6 py-4 whitespace-nowrap">
                      <div className="w-full max-w-[150px] flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-500 rounded-full" style={{ width: `${cohort.progress}%` }}></div>
                        </div>
                        <span className="text-xs font-bold text-gray-700">{cohort.progress}%</span>
                      </div>
                   </td>
                 </tr>
               ))}
             </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
