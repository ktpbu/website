import { config } from 'dotenv';
config();
import express from 'express';
import cors from 'cors';
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import usersRoute from './routes/userRoutes.js';
import eventsRoute from './routes/eventsRoute.js';
import websitePicsRoute from './routes/websitePicsRoute.js';
// import emailRoute from './routes/emailRoute.js'; Not working?
import { onRequest } from 'firebase-functions/v2/https';

// Firebase configuration (replace with your own config from Firebase Console)
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
};

// Initialize Firebase
const appFirebase = initializeApp(firebaseConfig);
const db = getFirestore(appFirebase);

const app = express();
app.use(express.json());

const allowedOrigins = [
  "https://www.ktp-bostonu.com",
  "https://ktp-bostonu.com",
  "https://www.ktpbostonu.com",
  "https://ktpbostonu.com",
  "http://localhost:5173"
];

app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

const PORT = process.env.APP_PORT;

// Pass the Firestore db instance to each route
app.use('/users', usersRoute(db));
app.use('/events', eventsRoute(db));
app.use('/websitePics', websitePicsRoute(db));
// app.use('/api/email', emailRoute); // No db needed

app.get('/', (request, response) => {
  return response.status(234).send('Welcome To the KTP App');
});

app.listen(PORT, () => {
  console.log(`App is listening to port: ${PORT}`);
});

// Cloud Functions answers OPTIONS before Express. Without this, preflight
// keeps the old single-origin allowlist even when Express CORS is updated.
export const api = onRequest({ cors: allowedOrigins }, app);