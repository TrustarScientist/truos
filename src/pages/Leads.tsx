import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { Send, Plus, CheckCircle, Clock, Sparkles } from 'lucide-react';
import { generateWhatsAppPitch } from '@/src/lib/ai';

export function Leads() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [draftingLeadId, setDraftingLeadId] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [track, setTrack] = useState('Builders');

  useEffect(() => {
    const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLeads(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'leads'), {
        name,
        phone,
        interestTrack: track,
        experienceLevel: 'beginner',
        status: 'new',
        createdAt: serverTimestamp()
      });
      setShowAddForm(false);
      setName('');
      setPhone('');
    } catch (e) {
      console.error('Error adding lead:', e);
    }
  };

  const handleWhatsAppClick = async (lead: any, useAI: boolean = false) => {
    // 1. Update status to 'contacted'
    if (lead.status === 'new') {
      try {
        await updateDoc(doc(db, 'leads', lead.id), {
          status: 'contacted'
        });
      } catch (error) {
        console.error('Failed to update lead status', error);
      }
    }
    
    // 2. Determine Message
    let message = '';
    if (useAI) {
      setDraftingLeadId(lead.id);
      message = await generateWhatsAppPitch(lead.name, lead.interestTrack, lead.experienceLevel || 'unknown');
      setDraftingLeadId(null);
    } else {
      message = `Hi ${lead.name}, this is Trustar Tech Institute! We noticed you're interested in the ${lead.interestTrack} track. Could we share more details about our upcoming cohort?`;
    }

    // 3. Open WhatsApp
    const formattedPhone = lead.phone.replace(/\D/g, ''); 
    const waUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
  };

  const markConverted = async (leadId: string) => {
    try {
      await updateDoc(doc(db, 'leads', leadId), {
        status: 'converted'
      });
      alert("Lead marked as converted! Assign them in the Students tab.");
    } catch (error) {
      console.error('Failed to update lead status', error);
    }
  };

  if (loading) return <div className="p-8">Loading leads...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Leads Management</h1>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Lead
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-medium mb-4">Capture New Lead</h2>
          <form onSubmit={handleAddLead} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input 
              type="text" required placeholder="Full Name" 
              value={name} onChange={e => setName(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <input 
              type="text" required placeholder="Phone Number (e.g. +234...)" 
              value={phone} onChange={e => setPhone(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <div className="flex space-x-2">
              <select 
                value={track} onChange={e => setTrack(e.target.value)}
                className="flex-1 border border-gray-300 rounded-md px-3 py-2 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="Builders">Builders Track</option>
                <option value="Design">Design Track</option>
                <option value="Data">Data Track</option>
              </select>
              <button type="submit" className="px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition shadow-sm">
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lead</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Track</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {leads.map((lead) => (
              <tr key={lead.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-bold text-gray-900">{lead.name}</div>
                  <div className="text-sm text-gray-500 font-mono mt-1">{lead.phone}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">
                    {lead.interestTrack}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {lead.status === 'new' && <span className="inline-flex items-center text-xs font-semibold text-blue-700 bg-blue-100 border border-blue-200 px-3 py-1 rounded-full"><Clock className="w-3 h-3 mr-1" /> New</span>}
                  {lead.status === 'contacted' && <span className="inline-flex items-center text-xs font-semibold text-orange-700 bg-orange-100 border border-orange-200 px-3 py-1 rounded-full">Contacted</span>}
                  {lead.status === 'converted' && <span className="inline-flex items-center text-xs font-semibold text-green-700 bg-green-100 border border-green-200 px-3 py-1 rounded-full"><CheckCircle className="w-3 h-3 mr-1" /> Converted</span>}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex justify-end space-x-2">
                  <div className="flex bg-green-50 border border-green-200 rounded-lg overflow-hidden p-1 shadow-sm">
                    <button 
                      onClick={() => handleWhatsAppClick(lead, false)}
                      className="inline-flex items-center px-3 py-1.5 text-green-700 hover:bg-green-100 rounded-md transition"
                      title="Standard Template"
                    >
                      <Send className="w-4 h-4 mr-1.5" /> WA
                    </button>
                    <button 
                      onClick={() => handleWhatsAppClick(lead, true)}
                      disabled={draftingLeadId === lead.id}
                      className="inline-flex items-center px-3 py-1.5 text-indigo-600 hover:bg-indigo-100 border-l border-green-200/50 rounded-r-md transition disabled:opacity-50"
                      title="Draft custom pitch with AI"
                    >
                      {draftingLeadId === lead.id ? (
                         <div className="w-4 h-4 mr-1.5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                      ) : (
                         <Sparkles className="w-4 h-4 mr-1.5" />
                      )}
                      AI Draft
                    </button>
                  </div>
                  {lead.status !== 'converted' && (
                    <button 
                      onClick={() => markConverted(lead.id)}
                      className="px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition border border-gray-200 self-center h-[34px] flex items-center"
                    >
                      Convert
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {leads.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-4">
                    <Send className="w-6 h-6 text-gray-400" />
                  </div>
                  <p>No leads yet. Capture your first lead!</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
