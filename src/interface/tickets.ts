import type { Timestamp } from "firebase/firestore";

export interface TicketProp {
  ticket_number: string;
  issued_by?: string;
  issued_at: Timestamp;
  customer_name: string;
  department: string;
  status: string;
  served_by: string;
  called_at: Timestamp | null;
  completed_at: Timestamp | null;
}