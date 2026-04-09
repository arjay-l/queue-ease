import { useState } from "react";
import Header from "./../components/layout/Header";
import TGF from "./../features/queue/TicketGeneratorForm";
import TQ from "./../features/queue/TicketQueue";
import { useLatestTicket } from "../hooks/useQueue";
import { Check, Printer } from "lucide-react";
import Button from "../components/ui/Button";
import type { TicketProp } from "./../interface/tickets";

export default function TicketGenerator() {
  const [dept, setDept] = useState("registrar");

  const { ticketLatestData } = useLatestTicket(dept);

  const [newTicket, setNewTicket] = useState<TicketProp[] | null>([]);

  return (
    <>
      <Header />

      {newTicket && newTicket.length > 0 && (
        <>
          <div className="absolute top-0 left-0 grid w-screen h-screen place-items-center z-1 backdrop-blur-lg px-6 font-['Inter']">
            <div className="flex flex-col items-center w-full max-w-md p-6 bg-white shadow-xl rounded-xl">
              <div className="p-4 bg-primary/30 rounded-xl w-fit">
                <Check color={"var(--color-primary)"} strokeWidth={4} />
              </div>

              <h1 className="mt-4 text-2xl font-black text-center">Ticket Generated Successfully</h1>
              <p className="text-sm font-semibold text-zinc-500">Print the ticket and let them wait in line.</p>

              <div className="w-full p-4 mt-4 bg-body rounded-xl">
                <div>
                  <div className="flex flex-col items-center px-4 py-2 bg-white rounded-xl">
                    <p className="px-4 py-1 text-xs font-black tracking-wider text-center rounded-full text-primary bg-primary/20 w-fit">
                      TICKET NUMBER
                    </p>
                    <span className="mt-4 text-4xl font-black uppercase text-primary font-['Montserrat']">
                      {ticketLatestData?.ticket?.ticket_number}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 my-5">
                    <div>
                      <p className="font-black text-[.6rem] text-zinc-500 tracking-wide font-['Montserrat']">
                        CUSTOMER NAME
                      </p>
                      <h1 className="font-bold font-['Quicksand'] capitalize">
                        {ticketLatestData?.ticket?.customer_name}
                      </h1>
                    </div>

                    <div className="text-right">
                      <p className="font-black text-[.6rem] text-zinc-500 tracking-wide font-['Montserrat']">
                        DEPARTMENT
                      </p>
                      <h1 className="font-bold font-['Quicksand'] capitalize">
                        {ticketLatestData?.ticket?.department}
                      </h1>
                    </div>
                  </div>

                  <div className="relative">
                    <hr className="relative w-full border-2 border-dashed border-zinc-400" />
                    <div className="absolute top-1/2 left-0 translate-x-[calc(-50%-1rem)] -translate-y-1/2 w-4 h-4 block bg-white rounded-full"></div>
                    <div className="absolute top-1/2 right-0 translate-x-[calc(50%+1rem)] -translate-y-1/2 w-4 h-4 block bg-white rounded-full"></div>
                  </div>

                  <div className="mt-5">
                    <p className="font-black text-[.6rem] text-zinc-500 tracking-wide font-['Montserrat']">
                      TIME ISSUED
                    </p>
                    <h1 className="font-bold font-['Quicksand'] capitalize">
                      {ticketLatestData?.ticket?.issued_at &&
                        new Date(ticketLatestData.ticket.issued_at.seconds * 1000).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                    </h1>
                  </div>
                </div>
              </div>

              <Button
                startIco={<Printer />}
                onClick={() => alert("print")}
                value="Print Ticket"
                className="py-4 mt-5 font-bold bg-primary hover:bg-primary-3 text-white rounded-xl tracking-wide font-['Montserrat'] text-sm"
                autoFocus
              />
              <Button
                onClick={() => setNewTicket(null)}
                value="Close"
                className="py-4 mt-3 font-bold bg-zinc-300 hover:bg-zinc-400 rounded-xl tracking-wide font-['Montserrat'] text-sm"
              />
            </div>
          </div>
        </>
      )}

      {/* <div className="grid grid-cols-[30%_1fr] gap-16 place-items-center h-[calc(100vh-64px)] px-16"> */}
      <div className="gap-16 md:pt-10 lg:px-12 lg:py-10 lg:grid lg:grid-cols-[40%_1fr] lg:items-center lg:justify-center lg:h-[calc(100vh-64px)]">
        <div className="flex p-12 bg-white md:max-w-xl md:shadow-xl md:rounded-xl md:mx-auto lg:rounded-lg lg:h-full lg:max-h-120 lg:w-full lg:p-10 lg:shadow-lg">
          <TGF setDept={setDept} setNewTicket={setNewTicket} />
        </div>

        {/* // TODO: Show queue list and the currently serving ticket */}
        <div className="mt-10 md:max-w-xl md:mx-auto lg:max-w-none lg:mx-0 lg:mt-0 lg:p-0 lg:max-h-120 lg:items-center lg:justify-center">
          <TQ
            includeCurrent={false}
            className="md:shadow-lg bg-zinc-300 md:rounded-xl"
            dept={dept}
            listClass="max-h-55"
          />
        </div>
      </div>
    </>
  );
}
