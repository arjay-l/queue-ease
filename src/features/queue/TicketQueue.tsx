import { useGetTicket } from "../../hooks/useQueue";

interface TicketQueue {
  includeCurrent: boolean;
  className?: string;
  listClass?: string;
  dept?: string;
}

export default function TicketQueue({ includeCurrent = false, dept, className, listClass }: TicketQueue) {
  const { ticketData, ticketLoading } = useGetTicket(dept);
  const tickets = ticketData?.tickets || [];

  return (
    <div className={`flex flex-col gap-4 w-full h-full p-4 ${className}`}>
      {includeCurrent && <p>Current</p>}

      <div className="flex justify-between font-['Inter']">
        <h1 className="font-black uppercase">{dept && dept + " -"} queue</h1>
        <span className="text-xs font-bold text-zinc-400">{tickets.length} Ticket on Queue</span>
      </div>

      {ticketLoading && (
        <div className="flex flex-col items-center justify-center py-4">
          <img src="./assets/loading-ui.svg" alt="" width={100} />
          <h1 className="font-black text-zinc-400">Loading...</h1>
        </div>
      )}

      {tickets.length === 0 && !ticketLoading && (
        <div className="flex flex-col items-center justify-center py-4">
          <img src="./assets/no-data.svg" alt="" width={100} />
          <h1 className="font-black text-zinc-400">No Ticket Found.</h1>
        </div>
      )}

      <div className={`flex flex-col gap-2 overflow-y-auto ${listClass} custom-scrollbar`}>
        {tickets.map((ticket) => (
          <div key={ticket.ticket_number + "-" + ticket.department} className="flex items-center px-4 py-2 bg-white rounded shadow">
            <div className="flex items-center gap-5">
              <p className="text-zinc-500 font-black text-2xl font-['Inter'] uppercase">{ticket.ticket_number}</p>
              <p className="text-sm font-bold capitalize text-zinc-500">{ticket.customer_name}</p>
              {!dept && <p className="text-sm font-bold capitalize text-zinc-300">• {ticket.department}</p>}
            </div>
            <p className="ml-auto text-xs text-right h-fit text-zinc-500">
              Issued at:{" "}
              {new Date(ticket.issued_at.seconds * 1000)
                .toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                .toString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
