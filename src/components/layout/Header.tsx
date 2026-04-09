import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { auth } from "../../lib/firebase";
import { signOut } from "firebase/auth";

import { useUser } from "./../../hooks/useUser";

import Logo from "./../../assets/Logo";
import { LogOut, User } from "lucide-react";
import Button from "../ui/Button";
import DialogModal from "./DialogModal";

interface Props {
  className?: string;
}

export default function Header({ className }: Props) {
  const { userData } = useUser();

  // Dropdown
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const toggleDropdown = () => {
    setOpen((prev) => !prev);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Logout Popup
  const [isLogoutPopup, setIsLogoutPopup] = useState(false);

  // Logout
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

  if (userData?.login_at && userData?.login_at.toDate().toLocaleDateString() != new Date().toLocaleDateString())
    handleLogout();

  return (
    <>
      <header className={`flex items-center justify-between px-16 w-screen h-16 ${className}`}>
        <div className="flex items-center">
          <Logo className="h-10" />
          <h1 className="text-2xl font-bold text-primary">QueueEase</h1>
        </div>

        <div className="relative" ref={dropdownRef}>
          <div
            className="grid p-2 duration-200 rounded-lg cursor-pointer place-items-center bg-zinc-400 hover:ring-1 hover:ring-zinc-500"
            onClick={toggleDropdown}
          >
            <User color="white" />
          </div>

          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 3 }}
                className="absolute right-0 mt-2 overflow-hidden bg-white rounded-lg shadow-lg"
              >
                <div className="py-2">
                  <div className="px-4 font-black capitalize text-md">
                    {userData?.firstName} {userData?.middleInitial}. {userData?.lastName}
                  </div>
                  <div className="px-4 text-sm font-bold tracking-wider text-zinc-400">{userData?.email}</div>
                </div>
                <hr className="block mx-4 border-zinc-300" />

                <Button
                  value="LOGOUT"
                  className="block w-full py-2 font-bold text-red-500 duration-200 cursor-pointer hover:bg-red-100/50"
                  onClick={() => {
                    setIsLogoutPopup(true);
                    setOpen(false);
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {isLogoutPopup && (
        <DialogModal isOpen={isLogoutPopup} onClose={() => setIsLogoutPopup(false)}>
          <div className="flex flex-col justify-center items-center">
            <div className="bg-red-600/20 p-4 rounded-xl text-red-600">
              <LogOut size={40} />
            </div>

            <h1 className="font-black text-3xl font-['Montserrat'] mt-10">LOGOUT?</h1>
            <p className="text-center font-medium text-zinc-500 mt-3">
              Are you sure you want to end your current shift and logout?
            </p>

            <Button
              value="Logout"
              onClick={handleLogout}
              className="bg-red-600/20 hover:bg-red-600/30 p-4 rounded-xl text-red-600 font-black font-['Montserrat'] tracking-wide mt-10"
              endIco={<LogOut size={16} strokeWidth={3} />}
            />

            <Button
              value="Cancel"
              onClick={() => setIsLogoutPopup(false)}
              className="hover:bg-zinc-200 p-4 rounded-xl font-black font-['Montserrat'] tracking-wide mt-2"
            />
          </div>
        </DialogModal>
      )}
    </>
  );
}
