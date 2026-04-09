import { auth } from "./../lib/firebase";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";

export default function TicketGenerator() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // Redirect to login page after logout
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <>
      <h1>Your Dashboard is Pending.</h1>
      <button onClick={handleLogout}>Logout</button>
    </>
  );
}
