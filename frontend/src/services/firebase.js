import{initializeApp}from'firebase/app';import{GoogleAuthProvider,getAuth}from'firebase/auth';
const cfg={apiKey:import.meta.env.VITE_FIREBASE_API_KEY,authDomain:import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,projectId:import.meta.env.VITE_FIREBASE_PROJECT_ID,appId:import.meta.env.VITE_FIREBASE_APP_ID};
export const firebaseConfigured=Object.values(cfg).every(Boolean);const app=firebaseConfigured?initializeApp(cfg):null;export const auth=app?getAuth(app):null;export const googleProvider=new GoogleAuthProvider();
