import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, getDocs, limit } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { Star, Trophy, Medal } from 'lucide-react';
import { useAuth } from '@/src/features/auth/useAuth';

export function Leaderboard() {
  const [leaders, setLeaders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { userData } = useAuth();

  useEffect(() => {
    // We only want to show the top students
    const fetchLeaderboard = async () => {
      // In a real app we'd paginate, here we grab top 20
      const q = query(
        collection(db, 'users'), 
        orderBy('points', 'desc'), 
        limit(20)
      );
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        setLeaders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      });
      return () => unsubscribe();
    };
    fetchLeaderboard();
  }, []);

  if (loading) return <div className="p-8">Loading leaderboard...</div>;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="text-center py-6">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4 shadow-inner">
          <Trophy className="w-8 h-8 text-purple-600" />
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Global Leaderboard</h1>
        <p className="mt-2 text-gray-500">Compete with your peers by earning points!</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {leaders.map((leader, index) => {
            const isMe = leader.id === userData?.id;
            
            let RankingIcon = null;
            if (index === 0) RankingIcon = () => <Trophy className="w-6 h-6 text-yellow-500" />;
            else if (index === 1) RankingIcon = () => <Medal className="w-6 h-6 text-gray-400" />;
            else if (index === 2) RankingIcon = () => <Medal className="w-6 h-6 text-amber-600" />;

            return (
              <div 
                key={leader.id} 
                className={`p-4 flex items-center transition-colors ${isMe ? 'bg-purple-50/50' : 'hover:bg-gray-50'}`}
              >
                <div className="flex-shrink-0 w-12 text-center font-bold text-gray-400">
                  {RankingIcon ? <RankingIcon /> : `#${index + 1}`}
                </div>
                
                <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-inner mx-4" 
                   style={{ background: isMe ? 'linear-gradient(to right bottom, #9333ea, #3b82f6)' : 'linear-gradient(to right bottom, #9ca3af, #d1d5db)' }}>
                  {(leader.name || 'U').charAt(0).toUpperCase()}
                </div>

                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-bold truncate ${isMe ? 'text-purple-900' : 'text-gray-900'}`}>
                    {leader.name || 'Anonymous User'}
                    {isMe && <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200">You</span>}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{leader.role === 'admin' ? 'Staff' : 'Student'}</p>
                </div>

                <div className="flex items-center justify-end font-mono">
                  <Star className="w-5 h-5 text-purple-500 mr-2" />
                  <span className="text-xl font-bold text-gray-900">{leader.points || 0}</span>
                </div>
              </div>
            );
          })}
          
          {leaders.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              No users found. Wait for the competition to begin!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
