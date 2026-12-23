// Firebase web config (public client identifiers). The API key lives in env.js, which is never pushed to GitHub.
import { FIREBASE_API_KEY } from '../env.js';

const firebaseConfig = {
  "projectId": "studio-5586811412-9a35c",
  "appId": "1:257961296604:web:7459ffb175895573bc2a19",
  "apiKey": FIREBASE_API_KEY,
  "authDomain": "studio-5586811412-9a35c.firebaseapp.com",
  "firestoreDatabaseId": "ai-studio-e97abb85-9a2d-44ff-b3ea-b4ee0470873d",
  "storageBucket": "studio-5586811412-9a35c.firebasestorage.app",
  "messagingSenderId": "257961296604",
  "measurementId": "",
  "oAuthClientId": "257961296604-v8a0teb8j4m8unb21ri69u6e5lb47a0j.apps.googleusercontent.com",
  "recaptchaSiteKey": ""
};
export default firebaseConfig;
