
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCsec-nt6C-bRmm5zIBNodJaOp3sZtug_A",
  authDomain: "elma-inventory-backend-7c956.firebaseapp.com",
  databaseURL: "https://elma-inventory-backend-7c956-default-rtdb.firebaseio.com",
  projectId: "elma-inventory-backend-7c956",
  storageBucket: "elma-inventory-backend-7c956.firebasestorage.app",
  messagingSenderId: "711619345021",
  appId: "1:711619345021:web:c11b3d9c1e5b78740ecf14"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);