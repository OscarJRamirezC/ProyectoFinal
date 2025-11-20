import React, { createContext, useState, useContext, useEffect } from "react";
import { auth, firestore } from "../config/firebaseClient";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(async (usuarioFirebase) => {
      if (usuarioFirebase) {
        const userDoc = await firestore()
          .collection("usuarios")
          .doc(usuarioFirebase.uid)
          .get();

        setUser({
          uid: usuarioFirebase.uid,
          email: usuarioFirebase.email,
          ...userDoc.data(),
        });
      } else {
        setUser(null);
      }

      setLoading(false); 
    });

    return unsubscribe;
  }, []);

  const login = async (email, password) => {
    await auth().signInWithEmailAndPassword(email, password);
  };

  const logout = async () => {
    console.log("🔴 Cerrando sesión...");
    await auth().signOut();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}