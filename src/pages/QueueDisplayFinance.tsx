import { useWindows } from "../hooks/useWindow";
import { useServingTicket } from "../hooks/useQueue";
import TicketQueue from "../features/queue/TicketQueue";
import { useSkippedTicket } from "../hooks/useQueue";
import { useEffect, useRef } from "react";

export default function QueueDisplay() {
  const { windowsData } = useWindows();
  const window1 = windowsData?.windows[0];
  const serving1 = useServingTicket(window1?.occupied_by || "").ticketServingData?.ticket;
  const window2 = windowsData?.windows[1];
  const serving2 = useServingTicket(window2?.occupied_by || "").ticketServingData?.ticket;

  const { skippedData } = useSkippedTicket("finance");
  const skippedTickets = skippedData?.tickets || [];

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  const prevCalled1 = useRef<string | null>(null);
  const prevCalled2 = useRef<string | null>(null);

  useEffect(() => {
    if (serving1?.called_at && serving1.called_at.toString() !== prevCalled1.current) {
      prevCalled1.current = serving1.called_at.toString();
      speak(`Ticket ${serving1.ticket_number}, proceed to window 1`);
    }

    if (serving2?.called_at && serving2.called_at.toString() !== prevCalled2.current) {
      prevCalled2.current = serving2.called_at.toString();
      speak(`Ticket ${serving2.ticket_number}, proceed to window 2`);
    }
  }, [serving1, serving2]);

  return (
    <div className="grid grid-cols-2 grid-rows-[auto_auto_1fr_1fr] md:grid-rows-[auto_auto_1fr] h-screen place-items-center gap-x-8 gap-y-4 px-8 py-4">
      <h1 className="col-span-2 bg-primary/20 text-primary font-bold text-xs md:text-lg md:font-black font-['Montserrat'] uppercase px-4 py-1 md:py-2 rounded-lg tracking-wider">
        Now Serving
      </h1>

      <div
        className={`flex flex-col w-full h-full py-2 md:py-4 overflow-hidden bg-white rounded-xl border-b-3 lg:border-b-7 ${window1?.status == "offline" && "border-zinc-300"} ${window1?.status == "break" && "border-amber-300"} ${window1?.status == "online" && "border-primary"}`}
      >
        <h1 className="font-bold text-center uppercase md:text-2xl lg:text-4xl text-primary">finance</h1>
        <div className="relative my-2 border-2 border-dashed md:my-4 border-body">
          <div className="absolute left-0 w-5 h-5 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-inner bg-body"></div>
          <div className="absolute right-0 w-5 h-5 translate-x-1/2 -translate-y-1/2 rounded-full shadow-inner bg-body"></div>
        </div>

        <div className="uppercase font-['Montserrat'] lg:my-20 font-black text-3xl md:text-6xl lg:text-9xl text-center text-primary">
          {window1?.status == "offline" && <h1 className="text-zinc-300 lg:text-8xl">offline</h1>}
          {window1?.status == "online" && (
            <h1 className="font-['Inter']">
              {serving1?.ticket_number || "---"}
              {}
            </h1>
          )}
          {window1?.status == "break" && <h1 className="text-amber-200 lg:text-8xl">On Break</h1>}
        </div>

        <div className="flex items-center justify-center gap-4 mt-4 md:mt-0 md:text-2xl lg:text-4xl">
          <h1 className="font-bold uppercase text-zinc-500">window</h1>
          <h1 className="uppercase font-black bg-zinc-300 px-2 md:p-2 rounded-xl font-['Inter']">01</h1>
        </div>
      </div>

      <div
        className={`flex flex-col w-full h-full py-2 md:py-4 overflow-hidden bg-white rounded-xl border-b-3 lg:border-b-7 ${window2?.status == "offline" && "border-zinc-300"} ${window2?.status == "break" && "border-amber-300"} ${window2?.status == "online" && "border-primary"}`}
      >
        <h1 className="font-bold text-center uppercase md:text-2xl lg:text-4xl text-primary">finance</h1>
        <div className="relative my-2 border-2 border-dashed md:my-4 border-body">
          <div className="absolute left-0 w-5 h-5 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-inner bg-body"></div>
          <div className="absolute right-0 w-5 h-5 translate-x-1/2 -translate-y-1/2 rounded-full shadow-inner bg-body"></div>
        </div>

        <div className="uppercase font-['Montserrat'] lg:my-20 font-black text-3xl md:text-6xl lg:text-9xl text-center my-auto text-primary">
          {window2?.status == "offline" && <h1 className="text-zinc-300 lg:text-8xl">offline</h1>}
          {window2?.status == "online" && <h1 className="font-['Inter']">{serving2?.ticket_number || "---"}</h1>}
          {window2?.status == "break" && <h1 className="text-amber-200 lg:text-8xl">On Break</h1>}
        </div>

        <div className="flex items-center justify-center gap-4 mt-4 md:mt-0 md:text-2xl lg:text-4xl">
          <h1 className="font-bold uppercase text-zinc-500">window</h1>
          <h1 className="uppercase font-black bg-zinc-300 px-2 md:p-2 rounded-xl font-['Inter']">02</h1>
        </div>
      </div>

      <div className="w-full col-span-2 md:col-span-1 bg-zinc-300 rounded-xl">
        <TicketQueue dept="finance" includeCurrent={false} className="min-h-70" listClass="max-h-55 h-full" />
      </div>
      <div className="flex flex-col justify-center w-full col-span-2 gap-4 md:col-span-1">
        <div className="flex items-center w-full gap-4">
          <h1 className="font-black font-['Montserrat']">SKIPPED</h1>
          <div className="relative w-full p-2 overflow-x-hidden bg-primary h-11">
            <div className="absolute left-0 flex gap-20 -translate-y-1/2 top-1/2 w-max animate-marquee">
              <h1 className="text-nowrap text-white text-xl font-black tracking-widest font-['Montserrat']">
                REMINDER: IF YOUR TICKET IS SKIPPED, IT WILL BE PLACED AT THE END OF THE QUEUE BASED ON THE TIME IT WAS
                SKIPPED.
              </h1>
              <h1 className="text-nowrap text-white text-xl font-black tracking-widest font-['Montserrat']">
                REMINDER: IF YOUR TICKET IS SKIPPED, IT WILL BE PLACED AT THE END OF THE QUEUE BASED ON THE TIME IT WAS
                SKIPPED.
              </h1>
            </div>
          </div>
        </div>
        <hr className="border-zinc-300" />
        <div className="overflow-hidden max-h-55 min-h-50">
          <div className="flex flex-col gap-2">
            {skippedTickets.length === 0 && (
              <div className="text-center text-zinc-400 font-bold">No Skipped Ticket Found.</div>
            )}

            {skippedTickets.map((ticket) => (
              <div
                key={ticket.ticket_number + "-" + ticket.department}
                className="flex items-center px-4 py-2 overflow-x-hidden bg-white rounded shadow"
              >
                <div className="flex items-center gap-5">
                  <p className="text-zinc-500 font-black text-2xl font-['Inter'] uppercase">{ticket.ticket_number}</p>
                  <p className="text-sm font-bold capitalize text-zinc-500">{ticket.customer_name}</p>
                </div>
                <p className="ml-auto text-xs text-right h-fit text-zinc-500">
                  Last Called:{" "}
                  {ticket.called_at?.toDate().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
