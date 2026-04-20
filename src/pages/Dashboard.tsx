import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { Users, BookOpen, Target, TrendingUp, Sparkles, BookType, Trophy, ArrowRight, Star } from 'lucide-react';
import { useAuth } from '@/src/features/auth/useAuth';
import { Link } from 'react-router-dom';

export function Dashboard() {
  const { user, userData } = useAuth();
  const isAdmin = userData?.role === 'admin' || user?.email === 'dtrustarscientist@gmail.com';
  
  const [stats, setStats] = useState({
    leads: 0,
    students: 0,
    cohorts: 0,
    activeCohorts: [] as any[],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      if (!userData) return;
      
      try {
        if (isAdmin) {
          const leadsSnap = await getDocs(collection(db, 'leads'));
          const studentsSnap = await getDocs(query(collection(db, 'students'), where('status', '==', 'active')));
          const cohortsSnap = await getDocs(collection(db, 'cohorts'));

          const cohorts = cohortsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

          setStats({
            leads: leadsSnap.size,
            students: studentsSnap.size,
            cohorts: cohortsSnap.size,
            activeCohorts: cohorts.slice(0, 5) // Just showing sample top 5
          });
        }
      } catch (e) {
        console.error("Error fetching stats:", e);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, [isAdmin, userData]);

  if (loading) return <div className="p-8">Loading dashboard metrics...</div>;

  // Student / Parent Dashboard View
  if (!isAdmin) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl shadow-lg p-8 sm:p-10 text-white relative overflow-hidden">
          <div className="absolute right-0 top-0 opacity-10 transform translate-x-1/3 -translate-y-1/4">
            <Sparkles className="w-64 h-64" />
          </div>
          <div className="relative z-10">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">
              Welcome back, {userData?.name?.split(' ')[0] || 'Student'}!
            </h1>
            <p className="text-blue-100 text-lg max-w-lg mb-8">
              Continue your learning journey. Check out new resources in the library or see where you stand on the leaderboard.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/library" className="inline-flex items-center px-5 py-3 rounded-lg bg-white text-blue-700 font-bold hover:bg-blue-50 transition-colors shadow-sm">
                <BookType className="w-5 h-5 mr-2" />
                Browse Library
              </Link>
              <Link to="/leaderboard" className="inline-flex items-center px-5 py-3 rounded-lg bg-blue-800/50 text-white font-bold hover:bg-blue-800/70 transition-colors shadow-sm backdrop-blur-sm border border-blue-500/30">
                <Trophy className="w-5 h-5 mr-2" />
                View Leaderboard
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2">My Progress</h3>
            <p className="text-sm text-gray-500 mb-6">Your active cohort enrollments will appear here once an admin assigns you.</p>
            <div className="p-4 bg-gray-50 rounded-lg text-center text-sm text-gray-500 border border-dashed border-gray-300">
              Awaiting cohort assignment
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mb-4">
              <Star className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Earn Trustar Coins</h3>
            <p className="text-sm text-gray-500 mb-4 px-4">
              Complete lessons and participate actively to earn coins. Use them to unlock premium resources!
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Admin Dashboard View
  const statCards = [
    { name: 'Total Leads', value: stats.leads, icon: Target, color: 'text-blue-600', bg: 'bg-blue-100' },
    { name: 'Active Students', value: stats.students, icon: Users, color: 'text-green-600', bg: 'bg-green-100' },
    { name: 'Total Cohorts', value: stats.cohorts, icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-100' },
    { name: 'Conversion Rate', value: stats.leads > 0 ? `${Math.round((stats.students / stats.leads) * 100)}%` : '0%', icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-100' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Admin Overview, {userData?.name?.split(' ')[0] || 'Admin'}</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div key={stat.name} className="bg-white overflow-hidden shadow-sm rounded-xl border border-gray-100 transition-all hover:shadow-md">
            <div className="p-5 flex items-center">
              <div className={`rounded-xl p-3 ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 truncate">{stat.name}</p>
                <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <h3 className="text-lg font-medium text-gray-900">Active Cohorts Overview</h3>
          <Link to="/cohorts" className="text-sm font-medium text-blue-600 hover:text-blue-800 flex items-center">
            View All <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
        <div className="px-6 py-5">
          {stats.activeCohorts.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {stats.activeCohorts.map((cohort, idx) => {
                const capacity = cohort.capacity || 0;
                const enrolled = cohort.studentsCount || 0;
                const seatsRemaining = capacity - enrolled;
                const fillPercentage = capacity > 0 ? (enrolled / capacity) * 100 : 0;

                return (
                  <div key={cohort.id || idx} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between group">
                    <div>
                      <p className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{cohort.name || 'Unnamed Cohort'}</p>
                      <p className="text-sm text-gray-500">{cohort.track || 'Unassigned Track'}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ease-out ${fillPercentage > 90 ? 'bg-green-500' : 'bg-blue-500'}`} 
                            style={{ width: `${Math.min(fillPercentage, 100)}%` }} 
                          />
                        </div>
                        <span className="text-sm font-bold text-gray-700">{enrolled}/{capacity}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{seatsRemaining} seats remaining</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                <BookOpen className="w-8 h-8 text-gray-400" />
              </div>
              <p>No active cohorts found. Start by creating a cohort.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
