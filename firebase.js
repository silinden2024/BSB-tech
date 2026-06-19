import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut 
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  doc, 
  updateDoc 
} from "firebase/firestore";
import { 
  getStorage, 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from "firebase/storage";

// Configuration Firebase utilisant les variables d'environnement (supporte Node/React/Vite)
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || process.env.REACT_APP_FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY || "",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || process.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.FIREBASE_PROJECT_ID || process.env.REACT_APP_FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || process.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.FIREBASE_APP_ID || process.env.REACT_APP_FIREBASE_APP_ID || process.env.VITE_FIREBASE_APP_ID || ""
};

// Initialisation de Firebase
const app = initializeApp(firebaseConfig);

// Initialisation des services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Fonctions d'authentification de base
const loginWithEmail = (email, password) => {
  return signInWithEmailAndPassword(auth, email, password);
};

const registerWithEmail = (email, password) => {
  return createUserWithEmailAndPassword(auth, email, password);
};

const logout = () => {
  return signOut(auth);
};

// Fonctions d'upload et de gestion de documents (PDF, ressources pédagogiques)
const uploadResource = async (file, path) => {
  const storageRef = ref(storage, path);
  const snapshot = await uploadBytes(storageRef, file);
  return getDownloadURL(snapshot.ref);
};

const getResourceUrl = (path) => {
  const storageRef = ref(storage, path);
  return getDownloadURL(storageRef);
};

const deleteResource = (path) => {
  const storageRef = ref(storage, path);
  return deleteObject(storageRef);
};

// Fonctions de base de données Firestore
// Gestion des utilisateurs
const getUsers = async () => {
  const querySnapshot = await getDocs(collection(db, "users"));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

const updateUserRole = async (userId, role) => {
  const userDocRef = doc(db, "users", userId);
  return updateDoc(userDocRef, { role });
};

const deleteUser = async (userId) => {
  const userDocRef = doc(db, "users", userId);
  return deleteDoc(userDocRef);
};

// Gestion des livres
const getBooks = async () => {
  const querySnapshot = await getDocs(collection(db, "books"));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

const addBook = async (bookData) => {
  const booksCollectionRef = collection(db, "books");
  const docRef = await addDoc(booksCollectionRef, {
    ...bookData,
    createdAt: new Date().toISOString()
  });
  return { id: docRef.id, ...bookData };
};

const deleteBook = async (bookId) => {
  const bookDocRef = doc(db, "books", bookId);
  return deleteDoc(bookDocRef);
};

// Statistiques & Quiz
const getQuizResults = async () => {
  const querySnapshot = await getDocs(collection(db, "quiz_results"));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

const saveQuizResult = async (resultData) => {
  const docRef = await addDoc(collection(db, "quiz_results"), {
    ...resultData,
    date: new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString()
  });
  return { id: docRef.id, ...resultData };
};

const getQuizzes = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "quizzes"));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (err) {
    console.error("Erreur lors de la récupération des quiz: ", err);
    return [];
  }
};

const addQuiz = async (quizData) => {
  const docRef = await addDoc(collection(db, "quizzes"), {
    ...quizData,
    createdAt: new Date().toISOString()
  });
  return { id: docRef.id, ...quizData };
};

export { 
  app, 
  auth, 
  db, 
  storage, 
  loginWithEmail, 
  registerWithEmail, 
  logout,
  uploadResource,
  getResourceUrl,
  deleteResource,
  getUsers,
  updateUserRole,
  deleteUser,
  getBooks,
  addBook,
  deleteBook,
  getQuizResults,
  saveQuizResult,
  getQuizzes,
  addQuiz
};
