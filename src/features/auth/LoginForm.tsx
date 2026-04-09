import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";

import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "./../../lib/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { updateUser } from "../../hooks/useUser";

import Input from "./../../components/ui/Input";
import Button from "./../../components/ui/Button";
import { Loader } from "lucide-react";

export default function LoginForm() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [verifying, setVerifying] = useState(false);

  const redirectUser = useCallback(
    async (uid: string) => {
      const userDoc = await getDoc(doc(db, "users", uid));

      if (userDoc.exists()) {
        const userData = userDoc.data();
        const userDashboard = userData.dashboard || "/dashboardpending";
        navigate(userDashboard, { replace: true });
      } else {
        navigate("/dashboardpending", { replace: true });
      }
    },
    [navigate],
  );

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) redirectUser(user.uid);
      else navigate("/");
    });

    return unsubscribe;
  }, [redirectUser, navigate]);

  const handleLogin = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    if (verifying) return;

    setVerifying(true);
    setEmailError("");
    setPasswordError("");

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);

      const uid = userCredential.user.uid;

      await Promise.all([updateUser(uid, { setLoginAt: true })]);

      await redirectUser(uid);
    } catch (error) {
      if (error instanceof FirebaseError) {
        const errorCode = error.code;

        if (errorCode === "auth/invalid-credential") {
          setEmailError(" ");
          setPasswordError("Invalid credentials");
        } else {
          setPasswordError(error.message);
        }
      } else {
        setPasswordError("Something went wrong.");
      }
    } finally {
      setVerifying(false);
    }
  };

  return (
    <>
      <form className="mt-15" onSubmit={handleLogin}>
        <Input
          label="email"
          placeholder="name@organization.com"
          id="email"
          name="email"
          type="email"
          inputClass="rounded-lg bg-slate-200"
          labelClass="uppercase"
          onChange={(e) => setEmail(e.target.value)}
          required
          autoFocus
          error={emailError}
        />
        <Input
          label="password"
          placeholder="••••••••"
          id="pwd"
          name="pwd"
          type="password"
          className="mt-10"
          inputClass="rounded-lg bg-slate-200"
          labelClass="uppercase"
          onChange={(e) => setPassword(e.target.value)}
          required
          error={passwordError}
        />

        <Button
          startIco={verifying ? <Loader color="var(--color-zinc-400)" className="animate-spin" /> : ""}
          value={verifying ? "initializing..." : "initialize session"}
          className="text-white py-4 font-black uppercase rounded-lg shadow-lg bg-primary hover:bg-primary-3 mt-13 shadow-primary/50 tracking-wide font-['Montserrat'] text-sm"
          disabled={verifying}
        />
      </form>
    </>
  );
}
