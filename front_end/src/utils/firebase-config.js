// Import các hàm cần thiết từ Firebase SDK
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyA2EH-rkn_ZGy-hlCHYkBLy6iAp0gqTYRM",
  authDomain: "sms-otp-70082.firebaseapp.com",
  projectId: "sms-otp-70082",
  storageBucket: "sms-otp-70082.firebasestorage.app",
  messagingSenderId: "488324043174",
  appId: "1:488324043174:web:f611dee24e5be82598ff67",
  measurementId: "G-ERMV80KFJT",
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

export { app, auth };
