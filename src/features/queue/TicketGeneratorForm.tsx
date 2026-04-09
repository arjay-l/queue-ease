import { useState } from "react";
import { db } from "./../../lib/firebase";
import { addDoc, collection, serverTimestamp, Timestamp } from "firebase/firestore";
import { useUser } from "./../../hooks/useUser";
import { useLatestTicket } from "../../hooks/useQueue";
import type { TicketProp } from "./../../interface/tickets";

import Input from "./../../components/ui/Input";
import Select from "./../../components/ui/Select";
import Button from "./../../components/ui/Button";
import { Ticket } from "lucide-react";

interface Props {
  setDept: React.Dispatch<React.SetStateAction<string>>;
  setNewTicket: React.Dispatch<React.SetStateAction<TicketProp[] | null>>;
}

export default function TicketGeneratorForm({ setDept, setNewTicket }: Props) {
  const { userData } = useUser();

  const [cName, setCName] = useState("");
  const [dept, setDeptLocal] = useState("registrar");

  const { ticketLatestData } = useLatestTicket(dept);

  const department = [
    { value: "registrar", label: "registrar" },
    { value: "finance", label: "finance" },
  ];

  const handleSubmitTicket = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const alpha = "abcdefghijklmnopqrstuvwxyz".split("");

    // Get latest ticket
    const latestTicket = ticketLatestData?.ticket?.ticket_number || "a-000";

    // Check latest ticket and generate new
    const [ticketInitial, ticketNumber] = latestTicket.split("-");
    const latestTicketAlpha = alpha.findIndex((v) => v === ticketInitial);
    const nextTicket =
      ticketNumber && parseInt(ticketNumber) < 999
        ? `${ticketInitial}-${(parseInt(ticketNumber) + 1).toString().padStart(3, "0")}`
        : `${alpha[latestTicketAlpha + 1]}-001`;

    const newTicketData = {
      ticket_number: nextTicket,
      issued_by: userData?.uid,
      issued_at: serverTimestamp() as Timestamp,
      customer_name: cName,
      department: dept,
      status: "waiting",
      served_by: "",
      called_at: null,
      completed_at: null,
    };

    try {
      await addDoc(collection(db, "tickets"), newTicketData);
      setNewTicket((prev) => [...(prev ?? []), newTicketData]);
    } catch (e) {
      console.log(e);
    }

    setCName("");
  };

  return (
    <form className="flex flex-col justify-center w-full" onSubmit={handleSubmitTicket}>
      <h1 className="text-3xl font-black font-['Inter']">Ticket Generator</h1>
      <Input
        id="customerName"
        label="customer name"
        className="mt-10"
        inputClass="rounded-lg bg-slate-200"
        labelClass="uppercase"
        placeholder="Enter Full Name"
        value={cName}
        required
        onChange={(e) => setCName(e.target.value)}
      />
      <Select
        id="department"
        label="department"
        options={department}
        className="mt-10"
        inputClass="rounded-lg bg-slate-200"
        labelClass="uppercase"
        onChange={(e) => {
          setDeptLocal(e.target.value);
          setDept(e.target.value);
        }}
      />
      <Button
        startIco={<Ticket />}
        type="submit"
        value="issue ticket"
        className="py-4 font-black text-white uppercase rounded-lg bg-primary hover:bg-primary-3 mt-13 tracking-wide font-['Montserrat'] text-sm"
      />
    </form>
  );
}
