import { Navigate } from "react-router-dom";

import { useEffect, useState } from "react";
import { auth, db } from "../../lib/firebase";
import { doc, getDoc } from "firebase/firestore";

interface Props {
  children: React.ReactNode;
  roles?: string[];
}

export default function ProtectedRoute({ children, roles }: Props) {
  const [user, setUser] = useState(auth.currentUser);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      setUser(user);

      if (user && roles && roles.length > 0) {
        const userDoc = doc(db, "users", user.uid);
        const userData = await getDoc(userDoc);

        if (userData.exists()) setUserRoles(userData.data().roles || []);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, [roles]);

  if (loading) return;

  if (!user) return <Navigate to="/" replace/>

  if (roles && !roles.some((role) => userRoles.includes(role))) return <Navigate to="/unauthorize" replace />;

  return <>{children}</>;
}
