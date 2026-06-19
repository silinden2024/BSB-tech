import React, { useState, useEffect } from "react";
import { getBooks, auth } from "./firebase.js";

/**
 * Library - Composant d'exploration et de consultation du catalogue de livres 
 * et manuels scolaires officiels pour Guinée Livres.
 */
export default function Library() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // States de recherche et de filtres
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("Tous");
  const [selectedSubject, setSelectedSubject] = useState("Tous");
  const [selectedSource, setSelectedSource] = useState("tous"); // "tous", "officiel", "enseignant"
  const [activeBookPreview, setActiveBookPreview] = useState(null);

  // Contextes utilisateur
  const [userEmail, setUserEmail] = useState("");

  const levels = ["Tous", "Primaire", "Collège", "Lycée", "Université"];
  const subjects = [
    "Tous",
    "Mathématiques",
    "Physique",
    "Chimie",
    "Biologie",
    "Français",
    "Anglais",
    "Histoire",
    "Géographie",
    "Philosophie",
    "Informatique"
  ];

  // Livres de démonstration pour peupler l'interface avec attrait 
  // si la base Firestore est vide (Assure une expérience visuelle optimale)
  const fallbackBooks = [
    {
      id: "fb-1",
      title: "Manuel d'Histoire de la Guinée - 10ème Année",
      author: "Institut National d'Éducation (INE)",
      educationalLevel: "Collège",
      subject: "Histoire",
      description: "Ce manuel officiel retrace l'histoire riche de la République de Guinée, de l'Empire du Manding jusqu'à l'indépendance de 1958 et les défis contemporains.",
      pageCount: 188,
      pdfUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
      createdAt: "2026-01-01T10:00:00Z"
    },
    {
      id: "fb-2",
      title: "Physique Chimie - Terminale SE/SM",
      author: "Inspecteurs Pédagogiques Nationaux",
      educationalLevel: "Lycée",
      subject: "Physique",
      description: "Cours complets, exercices corrigés de mécanique de Newton, d'électromagnétisme et de chimie organique conformes aux épreuves du Baccalauréat Unique guinéen.",
      pageCount: 310,
      pdfUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
      createdAt: "2026-02-15T14:30:00Z"
    },
    {
      id: "fb-3",
      title: "Lectures Choisies pour le Primaire",
      author: "Cellule de Lecture de l'Enseignement Élémentaire",
      educationalLevel: "Primaire",
      subject: "Français",
      description: "Contes traditionnels de la savane et de la forêt guinéenne, fables éducatives suivies de vocabulaire et de grammaire pour consolider la langue française dès le CM2.",
      pageCount: 92,
      pdfUrl: "#",
      createdAt: "2026-03-10T08:00:00Z"
    },
    {
      id: "fb-4",
      title: "Introduction à l'Algèbre Linéaire et Analyse",
      author: "Professeur Alpha Condé, Université de Conakry",
      educationalLevel: "Université",
      subject: "Mathématiques",
      description: "Cours rigoureux sur les espaces vectoriels, matrices rectangulaires, intégrales généralisées et équations différentielles pour les filières scientifiques.",
      pageCount: 245,
      pdfUrl: "#",
      createdAt: "2026-04-05T11:20:00Z"
    },
    {
      id: "fb-5",
      title: "Manuel de Géographie : Climat et Économie de la Guinée",
      author: "Éditions Scolaires de Guinée",
      educationalLevel: "Collège",
      subject: "Géographie",
      description: "Étude géographique détaillée des quatre régions naturelles de Guinée (Moyenne-Guinée, Haute-Guinée, Guinée-Forestière et Basse-Guinée) et aménagement du territoire.",
      pageCount: 140,
      pdfUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
      createdAt: "2026-05-12T09:15:00Z"
    },
    {
      id: "fb-6",
      title: "Algorithmique et Initiation à Python",
      author: "Département des Nouvelles Technologies de l'Information",
      educationalLevel: "Lycée",
      subject: "Informatique",
      description: "Apprentissage des structures de données fondamentales, boucles, conditions et fonctions à l'aide du langage de programmation moderne Python.",
      pageCount: 120,
      pdfUrl: "#",
      createdAt: "2026-05-20T16:00:00Z"
    }
  ];

  const loadCatalogData = async () => {
    setLoading(true);
    try {
      const fetched = await getBooks();
      setBooks(fetched);
      setError(null);
    } catch (err) {
      console.error("Impossible d'accéder au catalogue de livres Firestore :", err);
      setError("Les données n'ont pas pu être rapatriées en direct. Affichage du catalogue d'apprentissage local.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalogData();

    // Récupérer l'utilisateur courant s'il existe
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setUserEmail(user.email || "");
      }
    });

    return () => unsubscribe();
  }, []);

  // Déterminer la liste finale selon la présence de données Firestore
  const activeCatalog = books.length > 0 ? books : fallbackBooks;

  // Algorithme de filtrage multicritères
  const filteredBooks = activeCatalog.filter((book) => {
    const matchesSearch = 
      book.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      book.author?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (book.description && book.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesLevel = selectedLevel === "Tous" || book.educationalLevel === selectedLevel;
    const matchesSubject = selectedSubject === "Tous" || book.subject === selectedSubject;

    const isEnseignant = !!book.userUploadedByEmail;
    const matchesSource = 
      selectedSource === "tous" ||
      (selectedSource === "officiel" && !isEnseignant) ||
      (selectedSource === "enseignant" && isEnseignant);

    return matchesSearch && matchesLevel && matchesSubject && matchesSource;
  });

  return (
    <div style={styles.container}>
      {/* En-tête de la Bibliothèque */}
      <header style={styles.header}>
        <div style={styles.headerLiner}>
          <div style={styles.flagIcon}>📚🇬🇳</div>
          <div>
            <h1 style={styles.title}>Grande Bibliothèque Numérique</h1>
            <p style={styles.subtitle}>
              Accédez librement aux ressources pédagogiques agréées par l'Institut National d'Éducation de Guinée.
            </p>
          </div>
        </div>
        <button onClick={loadCatalogData} style={styles.refreshBtn} title="Recharger les manuels">
          🔄 Actualiser la bibliothèque
        </button>
      </header>

      {/* Sélecteur d'espace principal de documents d'étude */}
      <div style={{
        display: "flex",
        backgroundColor: "#FFFFFF",
        padding: "6px",
        borderRadius: "12px",
        marginBottom: "24px",
        gap: "8px",
        border: "1px solid #E5E7EB",
        boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
        flexWrap: "wrap"
      }}>
        <button
          onClick={() => setSelectedSource("tous")}
          style={{
            flex: 1,
            minWidth: "150px",
            padding: "12px 16px",
            border: "none",
            borderRadius: "8px",
            fontSize: "13.5px",
            fontWeight: "700",
            cursor: "pointer",
            backgroundColor: selectedSource === "tous" ? "#1F2937" : "transparent",
            color: selectedSource === "tous" ? "#FFFFFF" : "#4B5563",
            boxShadow: selectedSource === "tous" ? "0 2px 4px rgba(0,0,0,0.08)" : "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            transition: "all 0.15s ease-in-out"
          }}
        >
          🌐 Tous les Documents ({activeCatalog.length})
        </button>
        <button
          onClick={() => setSelectedSource("officiel")}
          style={{
            flex: 1,
            minWidth: "150px",
            padding: "12px 16px",
            border: "none",
            borderRadius: "8px",
            fontSize: "13.5px",
            fontWeight: "700",
            cursor: "pointer",
            backgroundColor: selectedSource === "officiel" ? "#CE1126" : "transparent",
            color: selectedSource === "officiel" ? "#FFFFFF" : "#4B5563",
            boxShadow: selectedSource === "officiel" ? "0 2px 4px rgba(0,0,0,0.08)" : "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            transition: "all 0.15s ease-in-out"
          }}
        >
          📚 Manuels Officiels ({activeCatalog.filter(b => !b.userUploadedByEmail).length})
        </button>
        <button
          onClick={() => setSelectedSource("enseignant")}
          style={{
            flex: 1,
            minWidth: "150px",
            padding: "12px 16px",
            border: "none",
            borderRadius: "8px",
            fontSize: "13.5px",
            fontWeight: "700",
            cursor: "pointer",
            backgroundColor: selectedSource === "enseignant" ? "#009460" : "transparent",
            color: selectedSource === "enseignant" ? "#FFFFFF" : "#4B5563",
            boxShadow: selectedSource === "enseignant" ? "0 2px 4px rgba(0,0,0,0.08)" : "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            transition: "all 0.15s ease-in-out"
          }}
        >
          🎓 Cours des Enseignants ({activeCatalog.filter(b => !!b.userUploadedByEmail).length})
        </button>
      </div>

      {selectedSource === "enseignant" && (
        <div style={{
          backgroundColor: "#D1FAE5",
          border: "1px solid #A7F3D0",
          color: "#065F46",
          padding: "14px 20px",
          borderRadius: "12px",
          fontSize: "14px",
          marginBottom: "24px",
          display: "flex",
          alignItems: "center",
          gap: "12px"
        }}>
          <span style={{ fontSize: "24px" }}>👨‍🏫</span>
          <div>
            <strong style={{ display: "block", fontSize: "15px", marginBottom: "2px" }}>Espace des Cours Pédagogiques de Guinée</strong>
            Ces ressources d'étude, fiches et notes de cours sont élaborées et offertes gracieusement par des enseignants de la République de Guinée.
          </div>
        </div>
      )}

      {selectedSource === "officiel" && (
        <div style={{
          backgroundColor: "#FEE2E2",
          border: "1px solid #FCA5A5",
          color: "#991B1B",
          padding: "14px 20px",
          borderRadius: "12px",
          fontSize: "14px",
          marginBottom: "24px",
          display: "flex",
          alignItems: "center",
          gap: "12px"
        }}>
          <span style={{ fontSize: "24px" }}>📚</span>
          <div>
            <strong style={{ display: "block", fontSize: "15px", marginBottom: "2px" }}>Programmes d'Études Officiels de l'État Guinéen</strong>
            Bénéficiez des guides d'enseignement et manuels scolaires officiels du programme national homologués par l'Institut National d'Éducation.
          </div>
        </div>
      )}

      {/* Barre de Recherche et Filtres Pédagogiques */}
      <section style={styles.filterSection}>
        {/* Champ textuel */}
        <div style={styles.searchBox}>
          <span style={styles.searchIcon}>🔍</span>
          <input 
            type="text" 
            placeholder="Rechercher un cours, un manuel, un sujet ou un auteur (ex: Algèbre)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm("")} style={styles.clearSearchBtn}>
              ✖️
            </button>
          )}
        </div>

        {/* Ligne des sélections */}
        <div style={styles.selectorsRow}>
          {/* Par Niveau Scolaire */}
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Niveau Académique :</label>
            <div style={styles.tagList}>
              {levels.map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setSelectedLevel(lvl)}
                  style={{
                    ...styles.levelTagBtn,
                    backgroundColor: selectedLevel === lvl ? "#CE1126" : "#E5E7EB",
                    color: selectedLevel === lvl ? "#FFFFFF" : "#374151",
                    fontWeight: selectedLevel === lvl ? "700" : "500"
                  }}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Par Discipline / Matière */}
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Par Discipline :</label>
            <select 
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              style={styles.dropdown}
            >
              {subjects.map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Résumé des résultats actifs */}
      <div style={styles.resultsBadgeRow}>
        <span style={styles.resultsCount}>
          <strong>{filteredBooks.length}</strong> {filteredBooks.length > 1 ? "ouvrages trouvés" : "ouvrage trouvé"}
        </span>
        {(selectedLevel !== "Tous" || selectedSubject !== "Tous" || searchTerm) && (
          <button 
            onClick={() => {
              setSelectedLevel("Tous");
              setSelectedSubject("Tous");
              setSearchTerm("");
            }} 
            style={styles.clearAllFiltersBtn}
          >
            Réinitialiser tous les filtres
          </button>
        )}
      </div>

      {/* Affichage d'erreur bénigne */}
      {error && (
        <div style={styles.infoBanner}>
          💡 {error} (Ressources locales activées pour votre confort de lecture).
        </div>
      )}

      {/* Grille principale des Livres */}
      {filteredBooks.length === 0 ? (
        <div style={styles.emptyContainer}>
          <div style={{ fontSize: "40px", marginBottom: "16px" }}>🔍</div>
          <h3 style={{ margin: "0 0 8px 0", color: "#1F2937" }}>Aucun document ne correspond à vos critères</h3>
          <p style={{ margin: 0, color: "#6B7280", fontSize: "14px" }}>
            Essayez de simplifier vos termes de recherche ou de sélectionner un autre niveau scolaire.
          </p>
        </div>
      ) : (
        <div style={styles.booksGrid}>
          {filteredBooks.map((book) => {
            // Assigner des couleurs d'accentuation guinéennes selon le niveau
            let accelColor = "#009460"; // Vert par défaut
            if (book.educationalLevel === "Lycée") accelColor = "#CE1126"; // Rouge
            if (book.educationalLevel === "Collège") accelColor = "#FCD116"; // Jaune/Orange
            if (book.educationalLevel === "Université") accelColor = "#2563EB"; // Bleu

            return (
              <article key={book.id} style={styles.bookCard}>
                {/* Visual book spine / color code */}
                <div style={{ ...styles.cardTopIndicator, backgroundColor: accelColor }}>
                  <div style={styles.topIndicatorText}>{book.educationalLevel}</div>
                  <div style={styles.subjectMiniBadge}>{book.subject || "Général"}</div>
                </div>

                <div style={styles.cardContent}>
                  <h3 style={styles.bookTitle} title={book.title}>{book.title}</h3>
                  <div style={styles.bookAuthor}>
                    {book.userUploadedByEmail ? (
                      <span style={{ color: "#009460", fontWeight: "700" }}>
                        👨‍🏫 Cours d'Enseignant : {book.author || "Enseignant Agréé"}
                      </span>
                    ) : (
                      <span>Écrit par: {book.author || "Éditeur Officiel"}</span>
                    )}
                  </div>
                  
                  {book.userUploadedByEmail && (
                    <div style={{
                      backgroundColor: "#D1FAE5",
                      color: "#065F46",
                      fontSize: "11px",
                      fontWeight: "700",
                      padding: "4px 8px",
                      borderRadius: "6px",
                      margin: "4px 0 8px 0",
                      alignSelf: "flex-start",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px"
                    }}>
                      🌟 Enseignant Validé Guinée ({book.userUploadedByEmail})
                    </div>
                  )}
                  
                  <p style={styles.bookDesc}>
                    {book.description || "Aucun descriptif fourni. Ce guide pédagogique est rédigé conformément aux circulaires didactiques ministérielles."}
                  </p>

                  {book.pageCount && (
                    <div style={styles.pageIndicator}>
                      📖 Volume : <strong>{book.pageCount} pages</strong>
                    </div>
                  )}

                  {/* Boutons d'action */}
                  <div style={styles.cardActions}>
                    <button 
                      onClick={() => setActiveBookPreview(book)}
                      style={styles.secondaryActionBtn}
                    >
                      Détails & Infos
                    </button>

                    {book.pdfUrl && book.pdfUrl !== "#" && book.pdfUrl !== "#text" ? (
                      <a 
                        href={book.pdfUrl} 
                        target="_blank" 
                        rel="noreferrer" 
                        style={{ ...styles.primaryActionBtn, backgroundColor: accelColor }}
                      >
                        Lire le Cours PDF
                      </a>
                    ) : book.courseContent ? (
                      <button 
                        onClick={() => setActiveBookPreview(book)}
                        style={{ ...styles.primaryActionBtn, backgroundColor: "#009460" }}
                      >
                        📖 Lire le Cours
                      </button>
                    ) : (
                      <button 
                        onClick={() => alert("Ce manuel est en cours de numérisation par l'Inspecteur d'Académie de votre région. Veuillez repasser d'ici peu.")}
                        style={{ ...styles.primaryActionBtn, backgroundColor: "#9CA3AF", cursor: "not-allowed" }}
                      >
                        Indisponible
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal de pré-lecture / Détails détaillés */}
      {activeBookPreview && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            {/* National Banner */}
            <div style={styles.modalHeaderStrip}>
              <div style={{ flex: 1, height: "4px", backgroundColor: "#CE1126" }} />
              <div style={{ flex: 1, height: "4px", backgroundColor: "#FCD116" }} />
              <div style={{ flex: 1, height: "4px", backgroundColor: "#009460" }} />
            </div>

            <div style={styles.modalContent}>
              <div style={styles.modalTopRow}>
                <span style={styles.levelBadge}>{activeBookPreview.educationalLevel}</span>
                <span style={styles.subjectBadge}>{activeBookPreview.subject}</span>
              </div>

              <h2 style={styles.modalTitle}>{activeBookPreview.title}</h2>
              <div style={styles.modalAuthor}>Auteur / Éditeur : <strong>{activeBookPreview.author}</strong></div>

              <div style={styles.modalScrollSection}>
                {activeBookPreview.courseContent ? (
                  <div style={{ backgroundColor: "#F0FDF4", border: "1px solid #A7F3D0", borderRadius: "10px", padding: "20px", marginTop: "12px", marginBottom: "16px", flex: 1 }}>
                    <h4 style={{ ...styles.modalSubHeader, color: "#065F46", marginTop: 0, borderBottom: "1px solid #A7F3D0", paddingBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}>
                      <span>📖</span> CONTENU INSTRUCTIONNEL DU COURS EN LIGNE
                    </h4>
                    <p style={{ fontFamily: "inherit", whiteSpace: "pre-wrap", fontSize: "14px", color: "#111827", lineHeight: "1.7", textAlign: "left" }}>
                      {activeBookPreview.courseContent}
                    </p>
                  </div>
                ) : (
                  <>
                    <h4 style={styles.modalSubHeader}>Présentation didactique académique :</h4>
                    <p style={styles.modalDescription}>
                      {activeBookPreview.description || "Ce guide didactique guinéen n'a pas encore de résumé rédigé. Il s'inscrit pleinement dans le cadre de la modernisation de l'alphabétisation des collèges et lycées de notre nation."}
                    </p>
                  </>
                )}
                
                <h4 style={styles.modalSubHeader}>Fiche d'identification :</h4>
                <ul style={styles.modalMetaList}>
                  <li>Format du fichier : <strong>{activeBookPreview.courseContent ? "Cours interactif sur écran (HTML)" : "Document Acrobat PDF"}</strong></li>
                  <li>Nombre de pages estimé : <strong>{activeBookPreview.pageCount || "Non spécifié"} pages</strong></li>
                  <li>Licence de consultation : <strong>Gracieuse (Ministère de l'Éducation de Guinée)</strong></li>
                  {activeBookPreview.createdAt && (
                    <li>Date d'indexation : <strong>{new Date(activeBookPreview.createdAt).toLocaleDateString("fr-FR")}</strong></li>
                  )}
                </ul>
              </div>

              {/* Modal controls */}
              <div style={styles.modalFooter}>
                <button 
                  onClick={() => setActiveBookPreview(null)} 
                  style={styles.modalCloseBtn}
                >
                  Fermer la leçon
                </button>

                {activeBookPreview.pdfUrl && activeBookPreview.pdfUrl !== "#" && activeBookPreview.pdfUrl !== "#text" ? (
                  <a 
                    href={activeBookPreview.pdfUrl} 
                    target="_blank" 
                    rel="noreferrer" 
                    style={styles.modalDownloadLink}
                    onClick={() => setActiveBookPreview(null)}
                  >
                    Ouvrir le document PDF officieux
                  </a>
                ) : activeBookPreview.courseContent ? (
                  <span style={{ color: "#047857", fontWeight: "700", fontSize: "13px", display: "flex", alignItems: "center", gap: "4px" }}>
                    ✓ Lecture directe activée
                  </span>
                ) : (
                  <span style={styles.modalUnavailable}>Hébergement en cours</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: "24px",
    maxWidth: "1200px",
    margin: "0 auto",
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    backgroundColor: "#F9FAFB",
    minHeight: "100vh"
  },
  header: {
    backgroundColor: "#111827",
    color: "#FFFFFF",
    padding: "24px",
    borderRadius: "16px",
    marginBottom: "24px",
    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "16px"
  },
  headerLiner: {
    display: "flex",
    alignItems: "center",
    gap: "16px"
  },
  flagIcon: {
    fontSize: "36px"
  },
  title: {
    margin: 0,
    fontSize: "24px",
    fontWeight: "800",
    letterSpacing: "-0.5px"
  },
  subtitle: {
    margin: "6px 0 0 0",
    fontSize: "14px",
    color: "#9CA3AF",
    lineHeight: "1.5"
  },
  refreshBtn: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#FFFFFF",
    padding: "10px 16px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background-color 0.2s"
  },
  filterSection: {
    backgroundColor: "#FFFFFF",
    padding: "24px",
    borderRadius: "14px",
    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
    border: "1px solid #E5E7EB",
    marginBottom: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "20px"
  },
  searchBox: {
    position: "relative",
    display: "flex",
    alignItems: "center"
  },
  searchIcon: {
    position: "absolute",
    left: "14px",
    color: "#9CA3AF"
  },
  searchInput: {
    width: "100%",
    padding: "12px 40px 12px 40px",
    borderRadius: "8px",
    border: "1px solid #D1D5DB",
    fontSize: "14px",
    outline: "none",
    transition: "border-color 0.15s, box-shadow 0.15s"
  },
  clearSearchBtn: {
    position: "absolute",
    right: "14px",
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#9CA3AF"
  },
  selectorsRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "24px",
    justifyContent: "space-between",
    alignItems: "flex-start"
  },
  filterGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  filterLabel: {
    fontSize: "12.5px",
    fontWeight: "700",
    color: "#4B5563"
  },
  tagList: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px"
  },
  levelTagBtn: {
    border: "none",
    padding: "6px 14px",
    borderRadius: "20px",
    fontSize: "12.5px",
    cursor: "pointer",
    transition: "all 0.1s ease"
  },
  dropdown: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #D1D5DB",
    fontSize: "13.5px",
    backgroundColor: "#FFFFFF",
    outline: "none",
    minWidth: "220px",
    cursor: "pointer"
  },
  resultsBadgeRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    padding: "0 4px"
  },
  resultsCount: {
    fontSize: "13.5px",
    color: "#4B5563"
  },
  clearAllFiltersBtn: {
    background: "none",
    border: "none",
    color: "#CE1126",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    textDecoration: "underline"
  },
  infoBanner: {
    backgroundColor: "#EFF6FF",
    border: "1px solid #BFDBFE",
    color: "#1E40AF",
    padding: "12px 16px",
    borderRadius: "10px",
    fontSize: "13px",
    marginBottom: "24px"
  },
  emptyContainer: {
    textAlign: "center",
    padding: "60px 24px",
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    border: "1px dashed #D1D5DB"
  },
  booksGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
    gap: "24px"
  },
  bookCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.03), 0 2px 4px -1px rgba(0,0,0,0.02)",
    border: "1px solid #E5E7EB",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    transition: "transform 0.2s, box-shadow 0.2s"
  },
  cardTopIndicator: {
    padding: "10px 16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  topIndicatorText: {
    color: "#FFFFFF",
    fontSize: "11px",
    fontWeight: "800",
    letterSpacing: "0.5px",
    textTransform: "uppercase"
  },
  subjectMiniBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    color: "#FFFFFF",
    fontSize: "10px",
    fontWeight: "700",
    padding: "2px 8px",
    borderRadius: "10px"
  },
  cardContent: {
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    flexGrow: 1
  },
  bookTitle: {
    margin: "0 0 6px 0",
    fontSize: "16px",
    fontWeight: "700",
    color: "#111827",
    lineHeight: "1.4",
    display: "-webkit-box",
    WebkitLineBreak: "after-white-space",
    overflow: "hidden"
  },
  bookAuthor: {
    fontSize: "11px",
    color: "#6B7280",
    marginBottom: "12px",
    fontWeight: "500"
  },
  bookDesc: {
    margin: "0 0 16px 0",
    fontSize: "13px",
    color: "#4B5563",
    lineHeight: "1.5",
    flexGrow: 1
  },
  pageIndicator: {
    fontSize: "12px",
    color: "#6B7280",
    marginBottom: "16px",
    backgroundColor: "#F3F4F6",
    padding: "4px 10px",
    borderRadius: "6px",
    display: "inline-block",
    alignSelf: "flex-start"
  },
  cardActions: {
    display: "flex",
    gap: "10px",
    marginTop: "auto"
  },
  secondaryActionBtn: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    color: "#4B5563",
    border: "none",
    padding: "9px 0",
    borderRadius: "8px",
    fontSize: "12.5px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background-color 0.15s"
  },
  primaryActionBtn: {
    flex: 1.5,
    color: "#FFFFFF",
    textAlign: "center",
    textDecoration: "none",
    padding: "9px 0",
    borderRadius: "8px",
    fontSize: "12.5px",
    fontWeight: "700",
    cursor: "pointer"
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(17, 24, 39, 0.6)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
    padding: "16px"
  },
  modalCard: {
    maxWidth: "520px",
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
    overflow: "hidden",
    animation: "slideUp 0.25s ease-out"
  },
  modalHeaderStrip: {
    display: "flex",
    height: "4px"
  },
  modalContent: {
    padding: "24px"
  },
  modalTopRow: {
    display: "flex",
    gap: "8px",
    marginBottom: "12px"
  },
  levelBadge: {
    backgroundColor: "#F3F4F6",
    color: "#374151",
    fontSize: "11px",
    fontWeight: "700",
    padding: "3px 10px",
    borderRadius: "12px"
  },
  subjectBadge: {
    backgroundColor: "#EFF6FF",
    color: "#2563EB",
    fontSize: "11px",
    fontWeight: "700",
    padding: "3px 10px",
    borderRadius: "12px"
  },
  modalTitle: {
    margin: "0 0 6px 0",
    fontSize: "20px",
    fontWeight: "800",
    color: "#111827",
    lineHeight: "1.3"
  },
  modalAuthor: {
    fontSize: "13px",
    color: "#4B5563",
    marginBottom: "18px"
  },
  modalScrollSection: {
    maxHeight: "260px",
    overflowY: "auto",
    borderTop: "1px solid #E5E7EB",
    borderBottom: "1px solid #E5E7EB",
    padding: "16px 4px",
    marginBottom: "20px"
  },
  modalSubHeader: {
    margin: "0 0 6px 0",
    fontSize: "12.5px",
    fontWeight: "700",
    color: "#1F2937",
    textTransform: "uppercase",
    letterSpacing: "0.2px"
  },
  modalDescription: {
    margin: "0 0 16px 0",
    fontSize: "13.5px",
    color: "#4B5563",
    lineHeight: "1.5"
  },
  modalMetaList: {
    margin: 0,
    paddingLeft: "20px",
    fontSize: "13px",
    color: "#4B5563",
    lineHeight: "1.6"
  },
  modalFooter: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px"
  },
  modalCloseBtn: {
    backgroundColor: "#F3F4F6",
    color: "#374151",
    border: "none",
    padding: "10px 18px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer"
  },
  modalDownloadLink: {
    backgroundColor: "#009460",
    color: "#FFFFFF",
    textDecoration: "none",
    padding: "10px 18px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: "700"
  },
  modalUnavailable: {
    backgroundColor: "#E5E7EB",
    color: "#9CA3AF",
    padding: "10px 18px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "not-allowed"
  }
};
