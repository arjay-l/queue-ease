import { useState, useEffect, useMemo } from "react";
import MediaQuery from "react-responsive";
import Header from "./../components/layout/Header";
import useWindowSize from "./../hooks/useBrowser";
import { useWindows, useIdWindow, updateWindow } from "../hooks/useWindow";
import Button from "../components/ui/Button";
import TicketQueue from "../features/queue/TicketQueue";
import { useUser, useUidUser, updateUser } from "./../hooks/useUser";
import DialogModal from "./../components/layout/DialogModal";
import { useNextTicket, useServingTicket, useServedTicket, updateTicket } from "./../hooks/useQueue";
import {
  CheckCircle2,
  InfoIcon,
  Monitor,
  MoveHorizontal,
  PanelsTopLeft,
  Power,
  RotateCw,
  SkipForward,
  SlidersHorizontal,
  User,
} from "lucide-react";

interface WindowProp {
  id: string;
  window: number;
  department: string;
  occupied_by?: string;
}

const isDesktopS = 1024;

function WindowButton({ window, onConfirm }: { window: WindowProp; onConfirm?: (window: WindowProp) => void }) {
  const { userData } = useUser();
  const user = useUidUser(window.occupied_by || "");

  const [isSelectWindowPopup, setIsSelectWindowPopup] = useState(false);

  const handleSelectWindow = async () => {
    if (!userData) return;

    try {
      onConfirm?.(window);

      await Promise.all([
        updateUser(userData.uid, { window_id: window.id }),
        updateWindow(window.id, { occupied_by: userData.uid, status: "online" }),
      ]);
    } catch (err) {
      console.error("Failed to assign window:", err);
    }
  };

  return (
    <>
      <button
        key={window.id}
        className="hover:bg-zinc-100 hover:shadow-md cursor-pointer duration-100 flex flex-col items-center justify-center w-full border-b-4 rounded-lg shadow-lg ring-2 ring-zinc-100 border-b-primary h-fit disabled:border-b-zinc-500 disabled:border-b p-2 font-['Montserrat'] text-primary"
        disabled={Boolean(window.occupied_by)}
        onClick={() => {
          setIsSelectWindowPopup(true);
        }}
      >
        <h1 className="text-xl font-bold text-zinc-500">WINDOW</h1>
        <h1 className="font-black text-7xl">{window.window}</h1>
        <p className="font-semibold uppercase text-zinc-500">{window.department}</p>
        {window.occupied_by && (
          <p className="text-xs capitalize">
            {user?.firstName} {user?.middleInitial}. {user?.lastName}
          </p>
        )}
        {!window.occupied_by && <p className="text-xs uppercase">ready to operate</p>}
      </button>

      {isSelectWindowPopup && (
        <DialogModal isOpen={isSelectWindowPopup} onClose={() => setIsSelectWindowPopup(false)}>
          <div className="flex flex-col items-center justify-center">
            <img src="./assets/services.svg" alt="" className="w-50" />

            <h1 className="font-black text-3xl font-['Montserrat'] mt-10 text-center">Window Assignment</h1>
            <p className="mt-3 font-medium text-center text-zinc-500">
              You have selected{" "}
              <span className="font-black text-primary capitalize font-['Montserrat']">
                {window.department} - Window {window.window}
              </span>
              . Do you want to start serving customers at this window now?
            </p>

            <Button
              value="Confirm"
              onClick={async () => {
                setIsSelectWindowPopup(false);
                await handleSelectWindow();
              }}
              className="bg-primary/20 hover:bg-primary/30 p-4 rounded-xl text-primary font-black font-['Montserrat'] tracking-wide mt-10"
            />

            <Button
              value="Cancel"
              onClick={() => setIsSelectWindowPopup(false)}
              className="hover:bg-zinc-200 p-4 rounded-xl font-black font-['Montserrat'] tracking-wide mt-2"
            />
          </div>
        </DialogModal>
      )}
    </>
  );
}

export default function AgentPage() {
  const { width, height } = useWindowSize();
  const { userData } = useUser();
  const { windowsData } = useWindows();
  const windows = windowsData?.windows || [];

  const window = useIdWindow(userData?.window_id || "");
  const [localWindow, setLocalWindow] = useState<WindowProp | null>(null);
  const [isWindowClosed, setIsWindowClosed] = useState(false);
  const activeWindow = isWindowClosed ? null : localWindow === null ? window : localWindow;

  const [windowSelectPopup, setwindowSelectPopup] = useState(false);

  const { ticketNextData } = useNextTicket(activeWindow?.department);
  const { ticketServingData } = useServingTicket(userData?.uid || "");
  const [elapsed, setElapsed] = useState("");

  const { servedTicketData } = useServedTicket(userData?.uid || "");
  const servedCount = servedTicketData?.tickets?.length || "---";

  const [isOnBreak, setIsOnBreak] = useState(false);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const averageServingTime = useMemo(() => {
    const servedTickets = servedTicketData?.tickets || [];
    if (!servedTickets.length) return 0;

    let totalSeconds = 0;
    let validCount = 0;

    servedTickets.forEach((ticket) => {
      if (!ticket?.called_at || !ticket?.completed_at) return;

      const called = ticket.called_at.toDate().getTime();
      const completed = ticket.completed_at.toDate().getTime();

      const diffSeconds = (completed - called) / 1000;

      totalSeconds += diffSeconds;
      validCount++;
    });

    return validCount === 0 ? 0 : totalSeconds / validCount;
  }, [servedTicketData?.tickets]);

  useEffect(() => {
    const calledAt = ticketServingData?.ticket?.called_at;

    if (!calledAt) return;

    const startMs = calledAt.toDate().getTime();

    const interval = setInterval(() => {
      const nowMs = Date.now();
      const diffSeconds = Math.floor((nowMs - startMs) / 1000);

      setElapsed(formatTime(diffSeconds));
    }, 1000);

    return () => clearInterval(interval);
  }, [ticketServingData?.ticket?.called_at]);

  const handleCloseWindow = async () => {
    if (!userData || !activeWindow) return;

    try {
      setIsOnBreak(false);
      await Promise.all([
        updateUser(userData.uid, { window_id: "" }),
        updateWindow(activeWindow.id, { occupied_by: "", status: "offline" }),
      ]);

      if (ticketServingData?.id) {
        await Promise.all([updateTicket(ticketServingData.id, { status: "waiting", served_by: "" })]);
      }
    } catch (err) {
      console.error("Failed to close window: ", err);
    }
  };

  const handleOnBreak = async (e: boolean) => {
    if (!activeWindow) return;
    const breakStatus = e ? "break" : "online";

    try {
      setIsOnBreak(e);
      await Promise.all([updateWindow(activeWindow.id, { status: breakStatus })]);
    } catch (err) {
      console.error("Failed to close window: ", err);
      setIsOnBreak(false);
    }
  };

  const handleCallNext = async () => {
    if (!userData || !ticketNextData) return;
    const id = ticketNextData.id;

    try {
      if (ticketServingData?.id) {
        const sid = ticketServingData.id;
        await Promise.all([updateTicket(sid, { status: "waiting", served_by: "", setIssuedAt: true })]);
      }
      await Promise.all([updateTicket(id, { status: "serving", served_by: userData.uid, setCalledAt: true })]);
    } catch (err) {
      console.log("Failed to serve next ticket: ", err);
    }
  };

  const handleComplete = async () => {
    if (!userData || !ticketServingData) return;
    const id = ticketServingData.id;

    try {
      await Promise.all([updateTicket(id, { status: "complete", served_by: userData.uid, setCompletedAt: true })]);
      setElapsed("");
    } catch (err) {
      console.log("Failed to serve next ticket: ", err);
    }
  };

  const [isCoolingDown, setIsCoolingDown] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const handleRecall = async () => {
    if (!userData || !ticketServingData) return;
    const id = ticketServingData.id;

    try {
      await Promise.all([updateTicket(id, { setCalledAt: true })]);

      // Start 5-second cooldown
      setIsCoolingDown(true);
      setCooldown(5);

      const interval = setInterval(() => {
        setCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setIsCoolingDown(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      console.log("Failed to serve next ticket: ", err);
    }
  };

  return (
    <>
      <Header />

      <MediaQuery maxWidth={isDesktopS - 1}>
        <div className="h-[calc(100vh-4rem)] flex flex-col justify-center items-center max-w-xl mx-auto px-10 font-['Montserrat']">
          <div className="p-5 bg-white rounded-lg shadow-lg">
            <Monitor size="50" strokeWidth={3} className="text-primary" />
          </div>
          <h1 className="mt-10 text-3xl font-black text-center">Larger Screen Required</h1>
          <p className="text-sm text-center text-zinc-500">
            This operation is optimized for larger displays. Please switch to a desktop device or expand your window to
            continue.
          </p>
          <div className="flex flex-col w-full gap-4 mt-10 md:grid md:grid-cols-2">
            <div className="flex flex-col w-full h-full px-4 py-6 bg-white shadow rounded-xl text-zinc-500">
              <MoveHorizontal className="text-primary" />
              <h1 className="mt-3 mb-2 text-sm font-bold">OPTIMIZED VIEW</h1>
              <p className="text-xs">
                Complex Data visualization and queue grids require a minimum of {isDesktopS}px width.
              </p>
            </div>

            <div className="flex flex-col w-full h-full px-4 py-6 bg-white shadow rounded-xl text-zinc-500">
              <SlidersHorizontal className="text-primary" />
              <h1 className="mt-3 mb-2 text-sm font-bold">ADVANCE CONTROLS</h1>
              <p className="text-xs">
                Multi-pane contols are only accessible on tablet landscape or desktop environments.
              </p>
            </div>
          </div>
          <hr className="w-full my-10 border-zinc-200" />
          <p className="flex items-center gap-2 text-xs text-zinc-500">
            <InfoIcon size={12} /> CURRENT RESOLUTION: {width} x {height}
          </p>
        </div>
      </MediaQuery>

      <MediaQuery minWidth={isDesktopS}>
        <div className="grid max-w-6xl grid-cols-4 grid-rows-5 gap-5 px-4 py-12 mx-auto">
          <div className="col-span-3 row-span-2 p-4 bg-white shadow-lg rounded-xl">
            {!activeWindow && (
              <div className="grid grid-cols-4 grid-rows-[10%_1fr] gap-4 gap-x-8 h-full place-items-center">
                <h1 className="col-span-4 font-bold text-zinc-500 text-2xl text-center font-['Montserrat']">
                  Select Window
                </h1>
                {windows.map((window) => (
                  <WindowButton
                    key={window.id + "-" + window.department}
                    window={window}
                    onConfirm={(window) => {
                      setIsWindowClosed(false);
                      setLocalWindow(window);
                    }}
                  />
                ))}
              </div>
            )}

            {activeWindow && (
              <div className="flex flex-col h-full ">
                <div className="grid grid-cols-3 font-['Montserrat'] font-bold h-full flex-1">
                  <h1 className="text-primary place-self-center col-start-2">CURRENT TICKET</h1>
                  <div className="flex items-center gap-2 ml-auto text-xs text-zinc-300 w-fit">
                    SERVING TIME: <span className="text-zinc-500">{elapsed || "---"}</span>
                  </div>
                </div>

                <div className="grid place-items-center flex-5">
                  <h1 className="font-['Inter'] font-black text-9xl text-zinc-700 uppercase">
                    {isOnBreak ? (
                      <span className="text-amber-200">ON BREAK</span>
                    ) : (
                      ticketServingData?.ticket?.ticket_number || "---"
                    )}
                  </h1>
                </div>

                <div className="grid flex-1 grid-cols-3">
                  <h1 className="flex flex-1 col-start-2 gap-2 px-4 py-1 font-bold rounded-lg place-self-center bg-primary/20 text-primary">
                    <User /> {ticketServingData?.ticket?.customer_name || "---"}
                  </h1>
                  <p className="flex items-center justify-end text-xs font-bold uppercase text-zinc-400">
                    issued at:{" "}
                    {(ticketServingData?.ticket &&
                      new Date(ticketServingData?.ticket?.issued_at.seconds * 1000).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })) ||
                      "---"}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="row-span-2 bg-zinc-300 rounded-xl p-4 text-zinc-500 font-['Montserrat'] flex flex-col">
            <h1 className="font-black">DAILY PERFOMANCE</h1>

            <div className="my-auto">
              <p className="font-bold font-['Quicksand']">Tickets Served</p>
              <h1 className="text-zinc-700 font-black text-4xl font-['Inter']">{servedCount}</h1>

              <p className="font-bold font-['Quicksand'] mt-10">Average Time</p>
              <h1 className="text-zinc-700 font-black text-4xl font-['Inter']">
                {averageServingTime ? formatTime(averageServingTime) : "---"}{" "}
                <span className="text-xs font-bold font-['Quicksand'] text-zinc-400">min/ticket</span>
              </h1>
            </div>
          </div>

          <Button
            value="COMPLETE"
            className="text-white font-['Montserrat'] font-bold rounded-xl bg-primary hover:bg-primary-3 h-30"
            topIco={<CheckCircle2 />}
            disabled={!ticketServingData?.id || !activeWindow || isOnBreak}
            onClick={handleComplete}
          />
          <Button
            value={isCoolingDown ? `RECALL (${cooldown})` : "RECALL"}
            className="font-['Montserrat'] font-bold rounded-xl bg-zinc-300 hover:bg-zinc-400 h-30"
            topIco={<RotateCw />}
            disabled={!ticketServingData?.id || !activeWindow || isOnBreak || isCoolingDown}
            onClick={handleRecall}
          />
          <Button
            value="SKIP / CALL NEXT"
            className="text-white font-['Montserrat'] font-bold rounded-xl bg-gray-600 hover:bg-gray-500 h-30"
            topIco={<SkipForward />}
            disabled={!ticketNextData?.id || !activeWindow || isOnBreak}
            onClick={handleCallNext}
          />

          <div className="flex flex-col p-4 bg-white rounded-xl">
            <div className="flex items-center gap-4">
              <div className={`p-2 rounded-lg ${activeWindow ? "bg-primary/20" : "bg-zinc-200"}`}>
                <PanelsTopLeft size={20} className={activeWindow ? "text-primary" : "text-zinc-400"} />
              </div>
              <h1 className="font-bold capitalize">
                {activeWindow ? activeWindow?.department + "-" : "Select A"} Window {activeWindow?.window}
              </h1>
            </div>

            <div className="flex gap-2 mt-auto">
              {!isOnBreak && (
                <Button
                  value="go on break"
                  className="uppercase font-bold text-amber-700 rounded-lg font-['Montserrat'] bg-amber-500/20 hover:bg-amber-500/30 text-xs p-2"
                  disabled={!activeWindow}
                  onClick={() => handleOnBreak(true)}
                />
              )}

              {isOnBreak && (
                <Button
                  value="Back"
                  className="uppercase font-bold text-primary rounded-lg font-['Montserrat'] bg-primary/20 hover:bg-primary/30 text-xs p-2"
                  disabled={!activeWindow}
                  onClick={() => handleOnBreak(false)}
                />
              )}

              <Button
                startIco={<Power size={16} strokeWidth={3} />}
                className="flex-1 uppercase font-bold text-red-500 rounded-lg font-['Montserrat'] bg-red-200 hover:bg-red-300 text-xs p-2"
                title="Close Window"
                disabled={!activeWindow}
                onClick={() => {
                  setwindowSelectPopup(true);
                }}
              />

              {activeWindow && windowSelectPopup && (
                <DialogModal
                  isOpen={windowSelectPopup}
                  onClose={() => {
                    setwindowSelectPopup(false);
                  }}
                >
                  <div className="flex flex-col items-center justify-center">
                    <img src="./assets/close-tab.svg" alt="" className="w-50" />

                    <h1 className="font-black text-3xl font-['Montserrat'] mt-10 text-center">Close Window?</h1>
                    <p className="mt-3 font-medium text-center text-zinc-500">
                      You are in{" "}
                      <span className="font-black text-primary capitalize font-['Montserrat']">
                        {activeWindow?.department} - Window {activeWindow?.window}
                      </span>
                      . Are you sure to close this window?
                    </p>

                    <Button
                      value="Confirm"
                      onClick={async () => {
                        setwindowSelectPopup(false);
                        setIsWindowClosed(true);
                        await handleCloseWindow();
                      }}
                      className="bg-primary/20 hover:bg-primary/30 p-4 rounded-xl text-primary font-black font-['Montserrat'] tracking-wide mt-10"
                    />

                    <Button
                      value="Cancel"
                      onClick={() => setwindowSelectPopup(false)}
                      className="hover:bg-zinc-200 p-4 rounded-xl font-black font-['Montserrat'] tracking-wide mt-2"
                    />
                  </div>
                </DialogModal>
              )}
            </div>
          </div>
          <div className="col-span-3 row-span-2 bg-zinc-300 rounded-xl">
            <TicketQueue
              dept={activeWindow?.department}
              includeCurrent={false}
              className=""
              listClass="max-h-55 h-full"
            />
          </div>
          <div className="flex flex-col p-4 bg-white rounded-xl">
            <div className="flex items-center gap-4">
              <div className={`p-2 rounded-lg ${activeWindow ? "bg-emerald-500/20" : "bg-zinc-200"}`}>
                <Monitor size={20} className={activeWindow ? "text-emerald-500" : "text-zinc-400"} />
              </div>
              <h1 className="font-bold capitalize">{activeWindow?.department} Display</h1>
            </div>

            <div className="flex gap-2 mt-auto">
              {activeWindow && (
                <a
                  href={`/queuedisplay/${activeWindow?.department}`}
                  target="_blank"
                  className="w-full text-center uppercase font-bold text-emerald-600 rounded-lg font-['Montserrat'] bg-emerald-500/20 hover:bg-emerald-500/30 text-xs p-2"
                >
                  view display
                </a>
              )}

              {!activeWindow && (
                <div className="cursor-not-allowed w-full text-center uppercase font-bold text-zinc-400 rounded-lg font-['Montserrat'] bg-zinc-300 text-xs p-2">
                  view display
                </div>
              )}
            </div>
          </div>
        </div>
      </MediaQuery>
    </>
  );
}
