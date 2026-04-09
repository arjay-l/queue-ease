"user client";

import MediaQuery from "react-responsive";

import Logo from "./../assets/Logo";
import LoginForm from "./../features/auth/LoginForm";

export default function LoginPage() {
  // const isMobile = 480;
  // const isTablet = 768;
  const isDesktopS = 1024;
  // const isDesktopL = 1200;

  return (
    <>
      <div className="grid h-screen place-items-center">
        <div
          id="authCard"
          className="grid place-items-center md:place-items-stretch lg:grid-cols-[1fr_40%] w-full h-[calc(100vh-2.5rem)] lg:h-screen xl:h-auto xl:max-w-7xl xl:shadow-xl xl:rounded-xl overflow-hidden bg-white md:bg-transparent lg:bg-white"
        >
          <MediaQuery minWidth={isDesktopS}>
            <div className="flex flex-col bg-primary bg-[url(./assets/polka_bg.svg)] bg-cover bg-center p-12">
              <div className="flex items-center gap-6">
                <Logo color="white" />
                <h1 className="text-3xl font-bold text-white">QueueEase</h1>
              </div>
              <div className="flex flex-col justify-center h-full">
                <h1 className="text-6xl font-black text-white">Architectural</h1>
                <h1 className="text-6xl font-black text-primary-2">Operational Efficiency.</h1>
                <p className="mt-10 text-primary-2 text-medium">Curating transition through intelligent sequencing.</p>
                <p className="text-primary-2 text-medium">Experience the next generation of flow management.</p>
              </div>
            </div>
          </MediaQuery>

          <div className="flex-col justify-center px-12 lg:bg-transparent lg:rounded-noneflex rounded-xl md:bg-white md:max-w-xl md:h-fit md:py-12 md:shadow-lg md:self-center md:justify-self-center lg:h-full lg:shadow-none lg:py-30">
            <MediaQuery maxWidth={isDesktopS}>
              <div className="flex items-center gap-6 mb-15">
                <Logo className="size-10" />
                <h1 className="text-2xl font-bold text-primary">QueueEase</h1>
              </div>
            </MediaQuery>
            <h1 className="text-3xl font-bold">Access Portal</h1>
            <p className="font-semibold text-zinc-500">Enter your credentials to manage the queue.</p>
            <LoginForm />
          </div>
        </div>

        <div className="grid w-full h-10 text-sm bg-white place-items-center text-zinc-400 md:bg-transparent lg:absolute lg:w-fit lg:bottom-0 lg:left-0 lg:px-5">
          © 2026 QueueEase
        </div>
      </div>
    </>
  );
}
