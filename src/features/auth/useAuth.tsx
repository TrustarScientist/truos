import React, { useState, useEffect, createContext, useContext } from 'react';
import { User, onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { auth, db } from '../../lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

interface UserData {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'student' | 'parent' | 'org_admin' | 'instructor';
  coinBalance: number;
  points: number;
  trustarId: string;
  createdAt: any;
}

interface AuthContextType {
  user: User | null;
  userData: UserData | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  logOut: () => Promise<void>;
  completeRegistration: (role: 'student' | 'parent' | 'org_admin') => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

// Using top level provider to simplify state management
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        // Fetch or create user document
        const userRef = doc(db, 'users', currentUser.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          setUserData(userSnap.data() as UserData);
        } else {
          // User is authenticated but hasn't picked a role yet (Needs Onboarding)
          setUserData(null);
        }
      } else {
        setUserData(null);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logOut = async () => {
    await signOut(auth);
  };

  const completeRegistration = async (role: 'student' | 'parent' | 'org_admin') => {
    if (!user) return;
    const newUser: UserData = {
      id: user.uid,
      name: user.displayName || 'New User',
      email: user.email || '',
      role: role,
      coinBalance: 0,
      points: 0,
      trustarId: `TTR-2026-${Math.floor(Math.random() * 9000) + 1000}`,
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'users', user.uid), newUser);
    setUserData(newUser);
  };

  return (
    <AuthContext.Provider value={{ user, userData, loading, signInWithGoogle, logOut, completeRegistration }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
