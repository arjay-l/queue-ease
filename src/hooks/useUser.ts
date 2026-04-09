import { useEffect, useState } from "react";
import { auth, db } from "../lib/firebase";
import { doc, FieldValue, getDoc, serverTimestamp, Timestamp, updateDoc } from "firebase/firestore";

interface User {
  uid: string;
  email: string;
  firstName: string;
  middleInitial: string;
  middleName: string;
  lastName: string;
  window_id: string;
  login_at: {
    seconds: number;
    nanoseconds: number;
  };
}

interface UserData {
  uid: string;
  email: string;
  firstName: string;
  middleInitial: string;
  middleName: string;
  lastName: string;
  roles: [];
  window_id: string;
  login_at: Timestamp;
}

export function useUser() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [userLoading, setUserLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        setUserData(null);
        setUserLoading(false);
        return;
      }

      try {
        const email = user.email || "Unknown Email";
        const userDoc = await getDoc(doc(db, "users", user.uid));

        if (userDoc.exists()) {
          const data = userDoc.data();
          const middleName = data.middle_name || "";

          setUserData({
            uid: user.uid,
            email,
            firstName: data.first_name,
            middleInitial: middleName ? middleName[0] : "",
            middleName: middleName,
            lastName: data.last_name,
            roles: data.roles,
            window_id: data.window_id,
            login_at: data.login_at,
          });
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      } finally {
        setUserLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  return { userData, userLoading };
}

export function useUidUser(uid: string) {
  const [uidUser, setUidUser] = useState<User>();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userDoc = await getDoc(doc(db, "users", uid));

        if (userDoc.exists()) {
          const data = userDoc.data();
          const middleName = data.middle_name || "";

          setUidUser({
            uid: uid,
            email: data.email,
            firstName: data.first_name,
            middleInitial: middleName ? middleName[0] : "",
            middleName: middleName,
            lastName: data.last_name,
            window_id: data.window_id,
            login_at: data.login_at,
          });
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };

    if (uid) fetchUser();
  }, [uid]);

  return uidUser;
}

type FirestoreUser = {
  email: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  window_id: string;
  login_at: Timestamp | FieldValue;
};

export async function updateUser(uid: string, updates: Partial<User> & { setLoginAt?: boolean }) {
  try {
    const userRef = doc(db, "users", uid);

    const payload: Partial<FirestoreUser> = {};

    if (updates.email !== undefined) payload.email = updates.email;
    if (updates.firstName !== undefined) payload.first_name = updates.firstName;
    if (updates.middleName !== undefined) payload.middle_name = updates.middleName;
    if (updates.lastName !== undefined) payload.last_name = updates.lastName;
    if (updates.window_id !== undefined) payload.window_id = updates.window_id;
    if (updates.setLoginAt) payload.login_at = serverTimestamp();

    await updateDoc(userRef, payload);
  } catch (error) {
    console.error("Error updating user:", error);
  }
}
