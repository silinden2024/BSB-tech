import { db } from "../../firebase.js";
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy
} from "firebase/firestore";

// Export des références de collections officielles pour Guinée Livres
export const usersCollectionRef = collection(db, "users");
export const booksCollectionRef = collection(db, "books");
export const coursesCollectionRef = collection(db, "courses");

// ---------------------------------------------
// CRUD - Utilisateurs (Users)
// ---------------------------------------------

/**
 * Enregistre ou fusionne les informations d'un utilisateur (Élève/Enseignant/Admin)
 * @param {string} userId - L'identifiant unique UID
 * @param {Object} userData - Les attributs de l'utilisateur
 * @returns {Promise<Object>} Les données créées/mises à jour
 */
export const createUser = async (userId, userData) => {
  const userDocRef = doc(db, "users", userId);
  const dataToSet = {
    ...userData,
    updatedAt: new Date().toISOString()
  };
  await setDoc(userDocRef, dataToSet, { merge: true });
  return { id: userId, ...dataToSet };
};

/**
 * Récupère un utilisateur spécifique par son UID
 * @param {string} userId - L'identifiant unique UID
 * @returns {Promise<Object|null>} L'utilisateur ou null si inexistant
 */
export const getUser = async (userId) => {
  const userDocRef = doc(db, "users", userId);
  const docSnap = await getDoc(userDocRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
};

/**
 * Récupère la liste intégrale des utilisateurs enregistrés
 * @returns {Promise<Array>} Tableau d'utilisateurs
 */
export const getAllUsers = async () => {
  const querySnapshot = await getDocs(usersCollectionRef);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

/**
 * Met à jour un utilisateur existant
 * @param {string} userId - L'identifiant unique UID
 * @param {Object} userData - Les champs à mettre à jour
 * @returns {Promise<Object>} Les données fusionnées
 */
export const updateUser = async (userId, userData) => {
  const userDocRef = doc(db, "users", userId);
  const dataToUpdate = {
    ...userData,
    updatedAt: new Date().toISOString()
  };
  await updateDoc(userDocRef, dataToUpdate);
  return { id: userId, ...dataToUpdate };
};

/**
 * Supprime un compte utilisateur dans Firestore
 * @param {string} userId - L'identifiant unique UID
 * @returns {Promise<string>} L'ID de l'utilisateur supprimé
 */
export const deleteUser = async (userId) => {
  const userDocRef = doc(db, "users", userId);
  await deleteDoc(userDocRef);
  return userId;
};


// ---------------------------------------------
// CRUD - Livres / Manuels Scolaires (Books)
// ---------------------------------------------

/**
 * Référence un nouvel ouvrage dans le catalogue de Guinée Livres
 * @param {Object} bookData - Métadonnées du manuel scolaires (titre, sujet, etc.)
 * @returns {Promise<Object>} Document créé avec son ID Firestore
 */
export const createBook = async (bookData) => {
  const docRef = await addDoc(booksCollectionRef, {
    ...bookData,
    createdAt: new Date().toISOString()
  });
  return { id: docRef.id, ...bookData };
};

/**
 * Récupère un livre spécifique par son identifiant unique
 * @param {string} bookId - ID Firestore du livre
 * @returns {Promise<Object|null>} Le livre ou null
 */
export const getBook = async (bookId) => {
  const bookDocRef = doc(db, "books", bookId);
  const docSnap = await getDoc(bookDocRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
};

/**
 * Récupère tous les cours et livres présents dans le catalogue
 * @returns {Promise<Array>} Tableau ordonné par date de création décroissante
 */
export const getAllBooks = async () => {
  const q = query(booksCollectionRef, orderBy("createdAt", "desc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

/**
 * Met à jour les informations d'un manuel scolaire
 * @param {string} bookId - ID Firestore du livre
 * @param {Object} bookData - Informations modifiées
 * @returns {Promise<Object>} Document mis à jour
 */
export const updateBook = async (bookId, bookData) => {
  const bookDocRef = doc(db, "books", bookId);
  const dataToUpdate = {
    ...bookData,
    updatedAt: new Date().toISOString()
  };
  await updateDoc(bookDocRef, dataToUpdate);
  return { id: bookId, ...dataToUpdate };
};

/**
 * Supprime un livre de la base de données
 * @param {string} bookId - ID Firestore du livre
 * @returns {Promise<string>} L'ID supprimé
 */
export const deleteBook = async (bookId) => {
  const bookDocRef = doc(db, "books", bookId);
  await deleteDoc(bookDocRef);
  return bookId;
};


// ---------------------------------------------
// CRUD - Cours & Ressources Pédagogiques (Courses)
// ---------------------------------------------

/**
 * Publie une nouvelle ressource officielle ou polycopié de cours
 * @param {Object} courseData - Les caractéristiques du cours
 * @returns {Promise<Object>} Le cours inséré avec son identifiant
 */
export const createCourse = async (courseData) => {
  const docRef = await addDoc(coursesCollectionRef, {
    ...courseData,
    createdAt: new Date().toISOString()
  });
  return { id: docRef.id, ...courseData };
};

/**
 * Récupère un cours spécifique pour affichage
 * @param {string} courseId - ID de la session ou du cours
 * @returns {Promise<Object|null>} Le cours trouvé ou null
 */
export const getCourse = async (courseId) => {
  const courseDocRef = doc(db, "courses", courseId);
  const docSnap = await getDoc(courseDocRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
};

/**
 * Récupère l'intégralité des cours publiés par l'équipe enseignante
 * @returns {Promise<Array>} Liste ordonnée
 */
export const getAllCourses = async () => {
  try {
    const q = query(coursesCollectionRef, orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    // Fallback if index isn't fully ready yet, query without index
    console.warn("Retrying with unfiltered docs query:", error);
    const querySnapshot = await getDocs(coursesCollectionRef);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }
};

/**
 * Modifie le matériel d'un cours existant
 * @param {string} courseId - ID Firestore du cours
 * @param {Object} courseData - Attributs de mise à jour
 * @returns {Promise<Object>} Document mis à jour
 */
export const updateCourse = async (courseId, courseData) => {
  const courseDocRef = doc(db, "courses", courseId);
  const dataToUpdate = {
    ...courseData,
    updatedAt: new Date().toISOString()
  };
  await updateDoc(courseDocRef, dataToUpdate);
  return { id: courseId, ...dataToUpdate };
};

/**
 * Retire un cours de la sélection éducative
 * @param {string} courseId - ID du cours
 * @returns {Promise<string>} L'ID supprimé
 */
export const deleteCourse = async (courseId) => {
  const courseDocRef = doc(db, "courses", courseId);
  await deleteDoc(courseDocRef);
  return courseId;
};
