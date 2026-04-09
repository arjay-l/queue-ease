# QueueEase

[![Live Demo](https://img.shields.io/badge/Live-Demo-blue)]([https://your-vercel-url.vercel.app](https://queue-ease-lyart.vercel.app/))

**QueueEase** is a web-based queue management system designed to streamline operations in service environments.  
It simplifies ticket handling, improves organization, and provides real-time visibility for both customers and staff.

The process starts when a customer requests a ticket, receives a printed number, and waits while monitoring a display showing the currently served tickets.

---

## 🚀 Features

- 🎫 Ticket generation and printing
- 🪟 Multi-window serving system
- 🏢 Department-based queues (Finance & Registrar)
- 🔄 Real-time updates using Firestore
- 🔊 Voice announcements for called tickets
- 📊 Window status tracking
- ⚡ Smooth UI and responsive

---

## 🧠 System Flow

Request Ticket → Guard issues ticket → Waiting → Serving → Served

### Departments & Windows

- **Finance**
  - Window 1
  - Window 2

- **Registrar**
  - Window 1
  - Window 2

---

## 🛠️ Tech Stack

- **Frontend:** React + TypeScript (Vite)
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Backend / Realtime DB:** Firebase Firestore
- **Other APIs:** Web Speech API (for voice announcements)

---

## 🔊 Voice Announcement

QueueEase uses the browser's Speech Synthesis API to announce tickets:

```typescript
const speak = (text: string) => {
  const utterance = new SpeechSynthesisUtterance(text);
  window.speechSynthesis.speak(utterance);
};
```

---

## 📁 Project Structure

```
src/
 ├── assets/
 ├── components/
 │    ├── layout/
 │    └── ui/
 ├── features/
 │    ├── auth/
 │    └── queue/
 ├── hooks/
 ├── interface/
 ├── lib/
 └── pages/
```

---

## 🎮 How to Use

### For Customers

1. Approach the guard to request a ticket
2. Receive printed ticket number
3. Wait for your number to be called on the display

### For Staff / Agents

1. Select your assigned window
2. Click **Call Next Ticket**
3. System announces the ticket number
4. Complete or recall the ticket as needed

---

## ⚠️ Notes

- Voice announcements depend on browser support
- Ensure audio permissions are enabled in the browser

---

## 👤 Author

Arjay Lopez
GitHub: [https://github.com/arjay-l](https://github.com/arjay-l)

---

## 📄 License

```
This project is licensed under the MIT License.
```

---
