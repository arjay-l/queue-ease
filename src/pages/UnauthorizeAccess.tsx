import { useNavigate } from "react-router-dom";

import { House, ShieldAlert } from "lucide-react";
import Header from "../components/layout/Header";
import Button from "../components/ui/Button";

export default function UnauthorizeAcess() {
  const navigate = useNavigate();

  const handleReturn = () => {
    navigate("/", { replace: true });
  };

  return (
    <>
      <Header className="absolute" />
      <div className="bg-[url('./assets/blur_blue_background.jpg')] bg-cover bg-no-repeat w-screen h-screen flex flex-col justify-center items-center">
        <div className="p-10 border-2 rounded-lg bg-zinc-800 border-zinc-700">
          <ShieldAlert size="50" color="var(--color-primary)" />
        </div>

        <h1 className="text-white text-6xl font-black mt-10 font-['Roboto'] text-center">Unauthorized Access.</h1>
        <h1 className="text-primary-3 text-6xl font-black font-['Roboto']">Restricted Area.</h1>

        <p className="mt-10 font-medium text-white/50">You do not have permission to view this page.</p>
        <p className="mt-5 text-sm font-medium text-white/30">Please log in with the appropriate credentials.</p>

        <Button
          endIco={<House />}
          value="Return Home"
          className="max-w-xs py-4 font-black text-sm tracking-wider uppercase shadow-lg bg-primary hover:bg-primary-3 text-white mt-25 rounded-xl font-['Montserrat']"
          onClick={handleReturn}
        />
      </div>
    </>
  );
}
