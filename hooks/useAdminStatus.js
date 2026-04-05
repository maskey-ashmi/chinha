/**
 * useAdminStatus Hook
 * Checks if current user is an admin based on Firebase Firestore
 */

import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebaseConfig";

export const useAdminStatus = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    let unsubscribe;
    
    try {
      unsubscribe = onAuthStateChanged(auth, async (user) => {
        try {
          if (user) {
            setCurrentUser(user);

            // Check Firestore /staff/{userId} for role: 'admin'
            const staffRef = doc(db, "staff", user.uid);
            const staffSnap = await getDoc(staffRef);

            if (staffSnap.exists()) {
              const data = staffSnap.data();
              setIsAdmin(data.role === "admin");
            } else {
              setIsAdmin(false);
            }
          } else {
            setCurrentUser(null);
            setIsAdmin(false);
          }
        } catch (error) {
          console.error("Admin status check error:", error);
          setIsAdmin(false);
        } finally {
          setLoading(false);
        }
      });
    } catch (error) {
      console.error("Error initializing auth listener:", error);
      setLoading(false);
    }

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  return { isAdmin, loading, currentUser };
};

export default useAdminStatus;
