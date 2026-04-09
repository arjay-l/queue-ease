import {
  collection,
  doc,
  FieldValue,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "../lib/firebase";

interface Ticket {
  ticket_number: string;
  issued_by: string;
  issued_at: {
    seconds: number;
    nanoseconds: number;
  };
  customer_name: string;
  department: string;
  status: string;
  served_by: string;
  called_at: Timestamp | null;
  completed_at: Timestamp | null;
}

interface TicketsData {
  tickets: Ticket[];
}

interface TicketData {
  id: string;
  ticket: Ticket | null;
}

type FirestoreTicket = {
  status: string;
  served_by: string;
  issued_at: Timestamp | FieldValue;
  called_at: Timestamp | FieldValue;
  completed_at: Timestamp | FieldValue;
};

export function useGetTicket(dept?: string) {
  const [ticketData, setTicketData] = useState<TicketsData | null>(null);
  const [ticketLoading, setTicketLoading] = useState(true);

  useEffect(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const ticketRef = collection(db, "tickets");
    let ticketQ = query(
      ticketRef,
      where("status", "==", "waiting"),
      where("issued_at", ">=", start),
      where("issued_at", "<=", end),
      orderBy("issued_at", "asc"),
    );

    if (dept) {
      ticketQ = query(
        ticketRef,
        where("status", "==", "waiting"),
        where("department", "==", dept),
        where("issued_at", ">=", start),
        where("issued_at", "<=", end),
        orderBy("issued_at", "asc"),
      );
    }

    const unsubscribe = onSnapshot(
      ticketQ,
      (snapshot) => {
        const ticketsArray: Ticket[] = [];
        snapshot.forEach((doc) => {
          const ticket = doc.data() as Ticket;
          const issuedDate = ticket.issued_at?.seconds ? new Date(ticket.issued_at.seconds * 1000) : null;
          if (issuedDate && issuedDate >= start && issuedDate <= end) {
            ticketsArray.push(ticket);
          }
        });
        setTicketData({ tickets: ticketsArray });
        setTicketLoading(false);
      },
      (error) => {
        console.error("Error fetching tickets:", error);
        setTicketLoading(false);
      },
    );
    return () => unsubscribe();
  }, [dept]);

  return { ticketData, ticketLoading };
}

export function useSkippedTicket(dept?: string) {
  const [skippedData, setSkippedData] = useState<TicketsData | null>(null);

  useEffect(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const ticketRef = collection(db, "tickets");
    const ticketQ = query(
      ticketRef,
      where("status", "==", "waiting"),
      where("department", "==", dept),
      where("called_at", "!=", null),
      where("issued_at", ">=", start),
      where("issued_at", "<=", end),
      orderBy("called_at", "desc"),
    );

    const unsubscribe = onSnapshot(
      ticketQ,
      (snapshot) => {
        const ticketsArray: Ticket[] = [];
        snapshot.forEach((doc) => {
          const ticket = doc.data() as Ticket;
          const issuedDate = ticket.issued_at?.seconds ? new Date(ticket.issued_at.seconds * 1000) : null;
          if (issuedDate && issuedDate >= start && issuedDate <= end) {
            ticketsArray.push(ticket);
          }
        });
        setSkippedData({ tickets: ticketsArray });
      },
      (error) => {
        console.error("Error fetching tickets:", error);
      },
    );
    return () => unsubscribe();
  }, [dept]);

  return { skippedData };
}

export function useLatestTicket(dept = "registrar") {
  const [ticketLatestData, setTicketLatestData] = useState<TicketData | null>(null);
  const [ticketLatestLoading, setTicketLatestLoading] = useState(true);

  useEffect(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const ticketRef = collection(db, "tickets");
    const latestTicketQ = query(
      ticketRef,
      where("department", "==", dept),
      where("issued_at", ">=", start),
      where("issued_at", "<=", end),
      orderBy("issued_at", "desc"),
      limit(1),
    );

    const unsubscribe = onSnapshot(latestTicketQ, (snapshot) => {
      const latestTicketDoc = snapshot.docs[0] || null;
      setTicketLatestData({
        id: latestTicketDoc?.id || "",
        ticket: latestTicketDoc ? (latestTicketDoc.data() as Ticket) : null,
      });
      setTicketLatestLoading(false);
    });

    return () => unsubscribe();
  }, [dept]);

  return { ticketLatestData, ticketLatestLoading };
}

export function useNextTicket(dept = "registrar") {
  const [ticketNextData, setTicketNextData] = useState<TicketData | null>(null);
  const [ticketNextLoading, setTicketNextLoading] = useState(true);

  useEffect(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const ticketRef = collection(db, "tickets");
    const NextTicketQ = query(
      ticketRef,
      where("department", "==", dept),
      where("issued_at", ">=", start),
      where("issued_at", "<=", end),
      where("served_by", "==", ""),
      orderBy("issued_at", "asc"),
      limit(1),
    );

    const unsubscribe = onSnapshot(NextTicketQ, (snapshot) => {
      const NextTicketDoc = snapshot.docs[0] || null;
      setTicketNextData({
        id: NextTicketDoc?.id || "",
        ticket: NextTicketDoc ? (NextTicketDoc.data() as Ticket) : null,
      });
      setTicketNextLoading(false);
    });

    return () => unsubscribe();
  }, [dept]);

  return { ticketNextData, ticketNextLoading };
}

export function useServingTicket(uid: string) {
  const [ticketServingData, setTicketServingData] = useState<TicketData | null>(null);

  useEffect(() => {
    if (!uid) return;

    const ticketRef = collection(db, "tickets");
    const ServingTicketQ = query(ticketRef, where("served_by", "==", uid), where("status", "==", "serving"), limit(1));

    const unsubscribe = onSnapshot(ServingTicketQ, (snapshot) => {
      const ServingTicketDoc = snapshot.docs[0] || null;
      setTicketServingData({
        id: ServingTicketDoc?.id || "",
        ticket: ServingTicketDoc ? (ServingTicketDoc.data() as Ticket) : null,
      });
    });

    return () => unsubscribe();
  }, [uid]);

  return { ticketServingData };
}

export function useServedTicket(uid: string) {
  const [servedTicketData, setServedTicketData] = useState<TicketsData | null>(null);

  useEffect(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const ticketRef = collection(db, "tickets");
    const ticketQ = query(
      ticketRef,
      where("status", "==", "complete"),
      where("served_by", "==", uid),
      where("issued_at", ">=", start),
      where("issued_at", "<=", end),
      orderBy("issued_at", "asc"),
    );

    const unsubscribe = onSnapshot(
      ticketQ,
      (snapshot) => {
        const ticketsArray: Ticket[] = [];
        snapshot.forEach((doc) => {
          const ticket = doc.data() as Ticket;
          const issuedDate = ticket.issued_at?.seconds ? new Date(ticket.issued_at.seconds * 1000) : null;
          if (issuedDate && issuedDate >= start && issuedDate <= end) {
            ticketsArray.push(ticket);
          }
        });
        setServedTicketData({ tickets: ticketsArray });
      },
      (error) => {
        console.error("Error fetching tickets:", error);
      },
    );
    return () => unsubscribe();
  }, [uid]);

  return { servedTicketData };
}

export async function updateTicket(
  tid: string,
  updates: Partial<Ticket> & { setIssuedAt?: boolean; setCalledAt?: boolean; setCompletedAt?: boolean },
) {
  try {
    const userRef = doc(db, "tickets", tid);

    const payload: Partial<FirestoreTicket> = {};

    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.served_by !== undefined) payload.served_by = updates.served_by;
    if (updates.setIssuedAt) payload.issued_at = serverTimestamp();
    if (updates.setCalledAt) payload.called_at = serverTimestamp();
    if (updates.setCompletedAt) payload.completed_at = serverTimestamp();

    await updateDoc(userRef, payload);
  } catch (error) {
    console.error("Error updating ticket:", error);
  }
}
