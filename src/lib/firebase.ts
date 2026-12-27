import {initializeApp,getApps} from "firebase/app";
import {getAuth} from "firebase/auth";
import {getFirestore} from "firebase/firestore";
const app=getApps()[0]??initializeApp({
apiKey:process.env.NEXT_PUBLIC_FIREBASE_API_KEY||"AIzaSyAvl8KBmKWKbyUDbUNJ6QhE9EttTob9ZqM",
authDomain:process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN||"bahthy-2b085.firebaseapp.com",
projectId:process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID||"bahthy-2b085",
storageBucket:process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET||"bahthy-2b085.firebasestorage.app",
appId:process.env.NEXT_PUBLIC_FIREBASE_APP_ID||"1:696576653508:web:c88b1cf7ac8cf9249d3191"});
export const auth=getAuth(app);
export const db=getFirestore(app);
