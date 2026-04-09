// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBtn1R3V36xigGLzHAotG6HxNp-OpkuO9c",
  authDomain: "qeueease.firebaseapp.com",
  projectId: "qeueease",
  storageBucket: "qeueease.firebasestorage.app",
  messagingSenderId: "317573237319",
  appId: "1:317573237319:web:14f13840ecf53b5b09bf62",
  measurementId: "G-EEYRNMTJRL",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// const analytics = getAnalytics(app);

export const auth = getAuth(app);
export const db = getFirestore(app);
