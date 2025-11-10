import React, { createContext, useState, useContext, useEffect } from 'react';
import { auth, firestore } from '../config/firebaseClient';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Suscribirse a los cambios de estado de autenticación
    let unsubscribe = () => {};
    try {
      const authModule = auth();
      if (authModule && typeof authModule.onAuthStateChanged === 'function') {
        unsubscribe = authModule.onAuthStateChanged(async (user) => {
          if (user) {
            try {
              const userDoc = await firestore()
                .collection('usuarios')
                .doc(user.uid)
                .get();

              setUser({
                ...user,
                ...userDoc.data()
              });
            } catch (e) {
              console.error('Error fetching user doc:', e);
              setUser(user);
            }
          } else {
            setUser(null);
          }
          setLoading(false);
        });
      } else {
        // auth isn't available in this environment
        setLoading(false);
      }
    } catch (err) {
      console.error('[AuthContext] auth() failed:', err);
      setLoading(false);
    }

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      setUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

export default AuthContext;