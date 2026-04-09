import { collection, doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "../lib/firebase";

interface Window {
  id: string;
  window: number;
  occupied_by: string;
  status: string;
  department: string;
  serving: string;
}

interface WindowData {
  windows: Window[];
}

export function useWindows() {
  const [windowsData, setWindowData] = useState<WindowData | null>(null);

  useEffect(() => {
    const windowRef = collection(db, "windows");

    const unsubscribe = onSnapshot(
      windowRef,
      (snapshot) => {
        const windowsArray: Window[] = [];
        snapshot.forEach((doc) => {
          const window = doc.data() as Omit<Window, "id">;
          windowsArray.push({ id: doc.id, ...window });
        });

        setWindowData({ windows: windowsArray });
      },
      (error) => {
        console.error("Error fetching windows:", error);
      },
    );
    return () => unsubscribe();
  }, []);

  return { windowsData };
}

export function useIdWindow(id: string) {
  const [windowData, setWindowData] = useState<Window>();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const windowDoc = await getDoc(doc(db, "windows", id));

        if (windowDoc.exists()) {
          const data = windowDoc.data() as Omit<Window, "id">;
          setWindowData({ id: windowDoc.id, ...data });
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };

    if (id) fetchUser();
  }, [id]);

  return windowData;
}

interface Window {
  window: number;
  status: string;
  occupied_by: string;
  department: string;
  serving: string;
}

type FirestorWindow = {
  window: number;
  status: string;
  occupied_by: string;
  department: string;
  serving: string;
};

export async function updateWindow(wid: string, updates: Partial<Window>) {
  try {
    const userRef = doc(db, "windows", wid);

    const payload: Partial<FirestorWindow> = {};

    if (updates.window !== undefined) payload.window = updates.window;
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.occupied_by !== undefined) payload.occupied_by = updates.occupied_by;
    if (updates.department !== undefined) payload.department = updates.department;
    if (updates.serving !== undefined) payload.serving = updates.serving;

    await updateDoc(userRef, payload);
  } catch (error) {
    console.error("Error updating user:", error);
  }
}
