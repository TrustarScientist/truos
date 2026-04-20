import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { Plus, Users } from 'lucide-react';

export function Cohorts() {
  const [cohorts, setCohorts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [track, setTrack] = useState('Builders');
  const [capacity, setCapacity] = useState('20');
  const [mode, setMode] = useState('hybrid');

  useEffect(() => {
    const q = query(collection(db, 'cohorts'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCohorts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleCreateCohort = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'cohorts'), {
        name,
        track,
        mode,
        capacity: parseInt(capacity, 10),
        studentsCount: 0,
        startDate: serverTimestamp(),
        planType: 'Standard',
        createdAt: serverTimestamp()
      });
      setShowAdd(false);
      setName('');
    } catch (e) {
      console.error('Error adding cohort:', e);
    }
  };

  if (loading) return <div className="p-8">Loading cohorts...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Cohorts</h1>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create Cohort
        </button>
      </div>

      {showAdd && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <form onSubmit={handleCreateCohort} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 hover:bg-white">
            <input 
              type="text" required placeholder="Cohort Name (e.g. BC3)" 
              value={name} onChange={e => setName(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2"
            />
            <select value={track} onChange={e => setTrack(e.target.value)} className="border border-gray-300 rounded-md px-3 py-2">
              <option value="Builders">Builders Track</option>
              <option value="Design">Design Track</option>
              <option value="Data">Data Track</option>
            </select>
            <select value={mode} onChange={e => setMode(e.target.value)} className="border border-gray-300 rounded-md px-3 py-2">
              <option value="online">Online</option>
              <option value="physical">Physical</option>
              <option value="hybrid">Hybrid</option>
            </select>
            <input 
              type="number" required placeholder="Capacity" 
              value={capacity} onChange={e => setCapacity(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2"
            />
            <button type="submit" className="px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800">
              Save Cohort
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {cohorts.map((cohort) => {
          const cap = cohort.capacity || 0;
          const count = cohort.studentsCount || 0;
          const fill = cap > 0 ? (count / cap) * 100 : 0;
          
          return (
            <div key={cohort.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{cohort.name}</h3>
                  <p className="text-sm text-gray-500">{cohort.track} • {cohort.mode}</p>
                </div>
                <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {cohort.planType}
                </span>
              </div>
              
              <div className="mt-auto pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between text-sm mb-2">
                  <div className="flex items-center text-gray-700">
                    <Users className="w-4 h-4 mr-1.5 text-gray-400" />
                    {count} Enrolled
                  </div>
                  <span className="text-gray-500">{cap - count} Seats Left</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${fill > 90 ? 'bg-red-500' : 'bg-blue-500'}`} 
                    style={{ width: `${Math.min(fill, 100)}%` }} 
                  />
                </div>
              </div>
            </div>
          )
        })}
        {cohorts.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
            No cohorts active right now.
          </div>
        )}
      </div>
    </div>
  );
}
