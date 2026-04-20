import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, doc, setDoc, updateDoc, increment, serverTimestamp, runTransaction, where } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { BookType, Unlock, Coins, ShieldCheck, FileText, Video, Gift } from 'lucide-react';
import { useAuth } from '@/src/features/auth/useAuth';

const MOCK_RESOURCES = [
  { id: 'res1', title: 'Fullstack Interview Guide 2026', type: 'pdf', cost: 50, description: 'The absolute best guide for passing senior interviews.', url: '#' },
  { id: 'res2', title: 'Advanced React Patterns Video', type: 'video', cost: 100, description: '2 hour deep dive into compounding components and signals.', url: '#' },
  { id: 'res3', title: '1-on-1 Mentorship Session', type: 'perk', cost: 500, description: 'Book a 30 min session with a lead engineer.', url: '#' },
];

export function Library() {
  const { user, userData } = useAuth();
  const [unlocked, setUnlocked] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Note: Since creating resources in admin might not exist yet, we use a predefined const list, 
    // but check Firebase for unlocked state!
    async function fetchUnlocked() {
      if (!user) return;
      // Use where clause to satisfy firestore security rules
      const q = query(collection(db, 'user_resources'), where('userId', '==', user.uid));
      const snap = await getDocs(q);
      const myUnlocks: Record<string, boolean> = {};
      snap.docs.forEach(doc => {
        const data = doc.data();
        myUnlocks[data.resourceId] = true;
      });
      setUnlocked(myUnlocks);
    }
    fetchUnlocked();
  }, [user]);

  const handleUnlock = async (resource: typeof MOCK_RESOURCES[0]) => {
    if (!user || !userData) return;
    if (userData.coinBalance < resource.cost) {
      alert("Not enough Trustar Coins to unlock this resource!");
      return;
    }

    const confirm = window.confirm(`Unlock "${resource.title}" for ${resource.cost} coins?`);
    if (!confirm) return;

    setLoading(true);
    try {
      // Create a batch-like series of writes mapping to our loose rule permissions
      
      // 1. Log Transaction
      const txRef = doc(collection(db, 'transactions'));
      await setDoc(txRef, {
        userId: user.uid,
        type: 'debit',
        amount: resource.cost,
        reason: `Unlocked ${resource.title}`,
        createdAt: serverTimestamp()
      });

      // 2. Decrement Coin Balance
      await updateDoc(doc(db, 'users', user.uid), {
        coinBalance: increment(-resource.cost)
      });

      // 3. Mark as unlocked
      const urRef = doc(collection(db, 'user_resources'));
      await setDoc(urRef, {
        userId: user.uid,
        resourceId: resource.id,
        unlockedAt: serverTimestamp()
      });

      // Update local state temporarily
      setUnlocked(prev => ({ ...prev, [resource.id]: true }));
      // Reload UI or depend on context reload
      alert("Resource unlocked successfully!");
      window.location.reload(); // Simple refresh to pick up the new user context balance
    } catch (e) {
      console.error("Unlock failed", e);
      alert("Failed to unlock resource. Please contact support.");
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (type: string) => {
    if (type === 'pdf') return <FileText className="w-8 h-8 text-red-500" />;
    if (type === 'video') return <Video className="w-8 h-8 text-blue-500" />;
    return <Gift className="w-8 h-8 text-purple-500" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Resource Library</h1>
          <p className="text-sm text-gray-500 mt-1">Unlock premium educational materials using your Trustar Coins.</p>
        </div>
        <div className="hidden sm:flex items-center px-4 py-2 bg-orange-50 border border-orange-200 rounded-lg">
          <Coins className="w-5 h-5 text-orange-500 mr-2" />
          <span className="font-bold text-orange-700">{userData?.coinBalance || 0} Coins Available</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MOCK_RESOURCES.map(res => {
          const isUnlocked = unlocked[res.id];

          return (
            <div key={res.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col transition-all hover:shadow-md">
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center border border-gray-100 shadow-sm">
                    {getIcon(res.type)}
                  </div>
                  {isUnlocked ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <ShieldCheck className="w-3 h-3 mr-1" /> Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-800">
                      <Coins className="w-3 h-3 mr-1" /> {res.cost}
                    </span>
                  )}
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 leading-tight mb-2">{res.title}</h3>
                <p className="text-sm text-gray-500 mb-4 flex-1">{res.description}</p>
                
                {isUnlocked ? (
                  <button className="w-full mt-auto flex justify-center items-center px-4 py-2 bg-gray-50 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium">
                    <BookType className="w-4 h-4 mr-2" /> Access Material
                  </button>
                ) : (
                  <button 
                    onClick={() => handleUnlock(res)}
                    disabled={loading || (userData?.coinBalance || 0) < res.cost}
                    className="w-full mt-auto flex justify-center items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-sm border border-transparent"
                  >
                    <Unlock className="w-4 h-4 mr-2" /> Unlock ({res.cost} Coins)
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
