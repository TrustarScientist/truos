import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, doc, updateDoc, increment, addDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { Coins, Star, Search, PlusCircle, History } from 'lucide-react';

export function Settings() {
  const [users, setUsers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State for granting coins
  const [selectedUser, setSelectedUser] = useState('');
  const [amount, setAmount] = useState('100');
  const [rewardType, setRewardType] = useState('coins');
  const [reason, setReason] = useState('Reward for excellence');

  useEffect(() => {
    async function fetchData() {
      // Fetch users
      const usersSnap = await getDocs(query(collection(db, 'users')));
      setUsers(usersSnap.docs.map(d => ({ id: d.id, ...d.data() })));

      // Fetch txs
      const txSnap = await getDocs(query(collection(db, 'transactions'), orderBy('createdAt', 'desc')));
      setTransactions(txSnap.docs.map(d => ({ id: d.id, ...d.data() })).slice(0, 10)); // Just recent 10

      setLoading(false);
    }
    fetchData();
  }, []);

  const handleGrantReward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return alert('Select a user');

    const numAmount = parseInt(amount, 10);
    try {
      if (rewardType === 'coins') {
        // Log transaction
        await addDoc(collection(db, 'transactions'), {
          userId: selectedUser,
          type: 'credit',
          amount: numAmount,
          reason: reason,
          createdAt: serverTimestamp()
        });

        // Update user
        await updateDoc(doc(db, 'users', selectedUser), {
          coinBalance: increment(numAmount)
        });
      } else {
        // Only granting points (no tx ledger requirement dictated by rules, just update user)
        await updateDoc(doc(db, 'users', selectedUser), {
          points: increment(numAmount)
        });
      }

      alert("Reward granted successfully!");
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("Failed to grant reward. Check console.");
    }
  };

  const filteredUsers = users.filter(u => 
    (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (u.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-8">Loading admin settings...</div>;

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex items-center justify-between border-b border-gray-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">System Admin & Economy</h1>
          <p className="text-sm text-gray-500 mt-1">Manage users, issue coins, and award leaderboard points.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Issuance Panel */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 flex items-center bg-gray-50">
            <GiftIcon className="w-5 h-5 text-gray-400 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Issue Reward</h3>
          </div>
          <div className="p-6">
            <form onSubmit={handleGrantReward} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Search User</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    className="pl-10 block w-full border border-gray-300 rounded-md py-2 px-3 text-sm"
                    placeholder="Search by name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select User</label>
                <select 
                  required
                  value={selectedUser} 
                  onChange={(e) => setSelectedUser(e.target.value)}
                  className="block w-full border border-gray-300 rounded-md py-2 px-3 text-sm bg-white"
                >
                  <option value="" disabled>-- Select a valid user --</option>
                  {filteredUsers.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reward Type</label>
                  <select 
                    value={rewardType} 
                    onChange={(e) => setRewardType(e.target.value)}
                    className="block w-full border border-gray-300 rounded-md py-2 px-3 text-sm bg-white"
                  >
                    <option value="coins">Trustar Coins (Spendable)</option>
                    <option value="points">Points (Leaderboard)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                  <input 
                    type="number" required min="1"
                    value={amount} onChange={(e) => setAmount(e.target.value)}
                    className="block w-full border border-gray-300 rounded-md py-2 px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason / Note</label>
                <input 
                  type="text" required
                  value={reason} onChange={(e) => setReason(e.target.value)}
                  className="block w-full border border-gray-300 rounded-md py-2 px-3 text-sm"
                />
              </div>

              <button 
                type="submit" 
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                <PlusCircle className="w-4 h-4 mr-2" /> Issue Reward
              </button>
            </form>
          </div>
        </div>

        {/* Transaction History */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col max-h-[600px]">
          <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50 shrink-0">
            <div className="flex items-center">
              <History className="w-5 h-5 text-gray-400 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">Recent Transactions</h3>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-0">
            <ul className="divide-y divide-gray-100">
              {transactions.map(tx => {
                const isCredit = tx.type === 'credit';
                const userObj = users.find(u => u.id === tx.userId);
                return (
                  <li key={tx.id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{tx.reason}</p>
                        <p className="text-xs text-gray-500 mt-1">{userObj?.name || tx.userId}</p>
                      </div>
                      <div className={`flex items-center font-bold font-mono text-sm ${isCredit ? 'text-green-600' : 'text-orange-600'}`}>
                        {isCredit ? '+' : '-'}{tx.amount} <Coins className="w-3 h-3 ml-1" />
                      </div>
                    </div>
                  </li>
                );
              })}
              {transactions.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  No economy transactions recorded yet.
                </div>
              )}
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}

// Simple embedded icon to keep imports clean
function GiftIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 12 20 22 4 22 4 12"></polyline>
      <rect x="2" y="7" width="20" height="5"></rect>
      <line x1="12" y1="22" x2="12" y2="7"></line>
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path>
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path>
    </svg>
  );
}
