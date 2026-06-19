import React, { useState, useEffect } from "react";
import { auth, getQuizzes, saveQuizResult } from "./firebase.js";
import { generateQuiz } from "./src/services/aiTutor.js";

/**
 * QuizInterface - Composant d'évaluation interactif pour les élèves de Guinée.
 * Permet de passer des quiz générés par l'IA Gemini ou créés par les enseignants.
 */
export default function QuizInterface() {
  // Navigation / Modes de Quiz
  const [activeMode, setActiveMode] = useState("ia"); // 'ia' ou 'enseignants'
  const [studentEmail, setStudentEmail] = useState("");
  
  // États de chargement et d'erreur
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Liste des quiz d'enseignants chargés de Firestore
  const [teacherQuizzes, setTeacherQuizzes] = useState([]);

  // État du Quiz Actif (En cours d'exécution)
  const [activeQuiz, setActiveQuiz] = useState(null); // { title, subject, level, questions: [...] }
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [savingResult, setSavingResult] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Formulaire de génération IA
  const [iaSubject, setIaSubject] = useState("Mathématiques");
  const [iaLevel, setIaLevel] = useState("Lycée");
  const [iaTopic, setIaTopic] = useState("");

  const levels = ["Primaire", "Collège", "Lycée", "Université"];
  const subjects = [
    "Mathématiques", "Physique", "Chimie", "Biologie",
    "Français", "Anglais", "Histoire", "Géographie", "Philosophie", "Informatique"
  ];

  // Identification de l'élève connecté
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setStudentEmail(user.email || "bahsilinden@gmail.com");
      } else {
        setStudentEmail("bahsilinden@gmail.com"); // Fallback démo interactif
      }
    });
    return () => unsubscribe();
  }, []);

  // Charger les quiz enseignants au montage
  useEffect(() => {
    if (activeMode === "enseignants") {
      fetchTeacherQuizzes();
    }
  }, [activeMode]);

  const fetchTeacherQuizzes = async () => {
    setLoading(true);
    try {
      const fetched = await getQuizzes();
      setTeacherQuizzes(fetched);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les quiz enseignants.");
    } finally {
      setLoading(false);
    }
  };

  // Lancer la génération d'un quiz par l'IA
  const handleGenerateIaQuiz = async (e) => {
    e.preventDefault();
    if (!iaTopic.trim()) {
      alert("Veuillez saisir un thème d'apprentissage (ex: Équations du second degré, Seconde Guerre Mondiale, etc.)");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // Appel direct de l'API Gemini via notre service aiTutor
      const generatedQuestions = await generateQuiz(iaSubject, iaLevel, iaTopic.trim());
      
      if (!generatedQuestions || generatedQuestions.length === 0) {
        throw new Error("Aucune question n'a pu être formulée par le tuteur IA.");
      }

      // Initialiser le quiz généré
      setActiveQuiz({
        title: `${iaSubject} : ${iaTopic.trim()}`,
        subject: iaSubject,
        level: iaLevel,
        isIaGenerated: true,
        questions: generatedQuestions
      });

      // Configurer les compteurs de jeu
      setCurrentQuestionIndex(0);
      setSelectedAnswerIndex(null);
      setIsAnswered(false);
      setScore(0);
      setQuizFinished(false);
      setSaveSuccess(false);

    } catch (err) {
      console.error(err);
      setError("L'IA n'a pas pu concevoir le quiz pour le moment. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  // Démarrer un quiz enseignant sélectionné
  const handleStartTeacherQuiz = (quiz) => {
    setActiveQuiz({
      title: quiz.title,
      subject: quiz.subject || "Mathématiques",
      level: quiz.educationalLevel || "Lycée",
      isIaGenerated: false,
      questions: quiz.questions || []
    });

    setCurrentQuestionIndex(0);
    setSelectedAnswerIndex(null);
    setIsAnswered(false);
    setScore(0);
    setQuizFinished(false);
    setSaveSuccess(false);
  };

  // Soumettre la réponse à la question courante (Validation temps-réel)
  const handleSelectAnswer = (index) => {
    if (isAnswered) return; // Une seule tentative admissible par question

    setSelectedAnswerIndex(index);
    setIsAnswered(true);

    const correctIndex = activeQuiz.questions[currentQuestionIndex].correctAnswerIndex;
    if (index === correctIndex) {
      setScore(prev => prev + 1);
    }
  };

  // Passer à la question suivante ou finir le quiz
  const handleNextQuestion = async () => {
    const isLastQuestion = currentQuestionIndex >= activeQuiz.questions.length - 1;

    if (isLastQuestion) {
      setQuizFinished(true);
      await saveScoreToFirestore();
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswerIndex(null);
      setIsAnswered(false);
    }
  };

  // Sauvegarder immédiatement le résultat de l'élève connecté dans Firestore
  const saveScoreToFirestore = async () => {
    setSavingResult(true);
    try {
      const finalScore = score + (selectedAnswerIndex === activeQuiz.questions[currentQuestionIndex].correctAnswerIndex ? 1 : 0);
      const totalQuestions = activeQuiz.questions.length;

      const resultData = {
        email: studentEmail,
        quizTitle: activeQuiz.title,
        subject: activeQuiz.subject,
        score: finalScore,
        totalQuestions: totalQuestions,
        isIaGenerated: activeQuiz.isIaGenerated || false,
        studentName: auth.currentUser?.displayName || "Élève de Guinée"
      };

      await saveQuizResult(resultData);
      setSaveSuccess(true);
    } catch (err) {
      console.error("Échec de sauvegarde du score:", err);
    } finally {
      setSavingResult(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* HEADER PRINCIPAL */}
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={styles.headerLogo}>🏆</span>
          <div>
            <h1 style={styles.title}>Centre d'Évaluation & Quiz</h1>
            <p style={styles.subtitle}>
              Testez vos connaissances en direct grâce aux questions des enseignants ou générez un mini-examen personnalisé par l'IA.
            </p>
          </div>
        </div>
        <div style={styles.avatarBadge}>
          🎓 {studentEmail}
        </div>
      </header>

      {/* MODE SANS QUIZ ACTIF (SÉLECTION OU CRÉATION DE QUIZ) */}
      {!activeQuiz ? (
        <>
          {/* SWITCH DE LOGIQUE */}
          <div style={styles.tabContainer}>
            <button
              onClick={() => setActiveMode("ia")}
              style={{
                ...styles.tabButton,
                backgroundColor: activeMode === "ia" ? "#FFFF" : "transparent",
                color: activeMode === "ia" ? "#009460" : "#4B5563",
                boxShadow: activeMode === "ia" ? "0 2px 4px rgba(0,0,0,0.06)" : "none",
                fontWeight: activeMode === "ia" ? "800" : "600",
              }}
            >
              🤖 Quiz IA Personnalisé (Gemini)
            </button>
            <button
              onClick={() => setActiveMode("enseignants")}
              style={{
                ...styles.tabButton,
                backgroundColor: activeMode === "enseignants" ? "#FFFF" : "transparent",
                color: activeMode === "enseignants" ? "#CE1126" : "#4B5563",
                boxShadow: activeMode === "enseignants" ? "0 2px 4px rgba(0,0,0,0.06)" : "none",
                fontWeight: activeMode === "enseignants" ? "800" : "600",
              }}
            >
              👨‍🏫 Bibliothèque des Quiz d'Enseignants
            </button>
          </div>

          {error && (
            <div style={styles.errorBanner}>
              ⚠️ {error}
            </div>
          )}

          {/* ZONE DE CONTENU SELON LE MODE */}
          {activeMode === "ia" ? (
            <div style={styles.formContainer}>
              <div style={styles.formCard}>
                <div style={styles.cardHeader}>
                  <span style={{ fontSize: "28px" }}>⚡</span>
                  <div>
                    <h2 style={styles.cardTitle}>Générateur d'Évaluation IA</h2>
                    <p style={styles.cardSubtitle}>Configurez votre objectif d'études pour laisser notre Tuteur IA Gemini formuler un test sur mesure.</p>
                  </div>
                </div>

                <form onSubmit={handleGenerateIaQuiz} style={styles.form}>
                  <div style={styles.formRow}>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>Niveau Scolaire</label>
                      <select
                        value={iaLevel}
                        onChange={(e) => setIaLevel(e.target.value)}
                        style={styles.select}
                      >
                        {levels.map(lvl => (
                          <option key={lvl} value={lvl}>{lvl}</option>
                        ))}
                      </select>
                    </div>

                    <div style={styles.formGroup}>
                      <label style={styles.label}>Matière / Discipline</label>
                      <select
                        value={iaSubject}
                        onChange={(e) => setIaSubject(e.target.value)}
                        style={styles.select}
                      >
                        {subjects.map(sub => (
                          <option key={sub} value={sub}>{sub}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>Sujet à évaluer (Thème précis)</label>
                    <input
                      type="text"
                      value={iaTopic}
                      onChange={(e) => setIaTopic(e.target.value)}
                      placeholder="ex: Les fractions décimales, Électricité statique, Climat forestier..."
                      style={styles.input}
                    />
                    <small style={styles.inputHint}>Plus vous ciblez le thème, plus les questions seront adaptées à votre révision.</small>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    style={styles.generateButton}
                  >
                    {loading ? (
                      <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        🌀 Formulation du questionnaire en cours...
                      </span>
                    ) : (
                      "🚀 Demander à Gemini de construire mon Quiz"
                    )}
                  </button>
                </form>
              </div>

              {/* CONSEIL DU TUTEUR */}
              <div style={styles.tipBox}>
                <span style={{ fontSize: "22px" }}>💡</span>
                <p style={{ margin: 0, fontSize: "13px", lineHeight: "1.5" }}>
                  <strong>Conseil de réussite :</strong> Prenez le temps de bien relire vos explications pédagogiques à la fin de chaque réponse. C'est le meilleur moyen de consolider vos notions d'examen.
                </p>
              </div>
            </div>
          ) : (
            <div style={styles.teacherQuizzesSection}>
              {loading ? (
                <div style={{ textAlign: "center", padding: "40px" }}>
                  <span style={styles.loader}>🌀 Chargement des évaluations officielles de Guinée...</span>
                </div>
              ) : teacherQuizzes.length === 0 ? (
                <div style={styles.emptyStateContainer}>
                  <span style={{ fontSize: "48px" }}>📭</span>
                  <h3 style={{ margin: "12px 0 6px 0", color: "#1F2937" }}>Aucun quiz enseignant disponible</h3>
                  <p style={{ margin: 0, fontSize: "14px", color: "#6B7280", maxWidth: "450px", textAlign: "center" }}>
                    Aucun enseignant de l'établissement n'a encore publié de fiches de quiz pour cette section. Vous pouvez basculer sur l'onglet **Quiz IA** pour vous évaluer immédiatement !
                  </p>
                </div>
              ) : (
                <div style={styles.quizzesGrid}>
                  {teacherQuizzes.map((quiz) => (
                    <div key={quiz.id} style={styles.quizCard}>
                      <div style={styles.quizCardHeader}>
                        <span style={styles.subjectTag}>{quiz.subject || "Sciences"}</span>
                        <span style={styles.levelTag}>{quiz.educationalLevel || "Lycée"}</span>
                      </div>
                      <h3 style={styles.quizCardTitle}>{quiz.title}</h3>
                      <p style={styles.quizCardCount}>📝 {quiz.questions?.length ?? 0} Questions d'évaluation</p>
                      
                      <div style={styles.quizCardFooter}>
                        <div style={styles.authorBadge}>
                          👤 {quiz.authorEmail || "Professeur Agréé"}
                        </div>
                        <button
                          onClick={() => handleStartTeacherQuiz(quiz)}
                          style={styles.playButton}
                        >
                          Débuter ▶️
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        /* INTERFACE DIRECTE DE RUNNING QUIZ (PASSER LE QUIZ) */
        <div style={styles.quizPlayContainer}>
          {/* Header du Quiz en cours */}
          <div style={styles.playHeader}>
            <div>
              <span style={styles.playSubjectBadge}>{activeQuiz.subject} ({activeQuiz.level})</span>
              <h2 style={styles.playTitle}>{activeQuiz.title}</h2>
            </div>
            <button
              onClick={() => setActiveQuiz(null)}
              style={styles.quitButton}
            >
              Abbandonner ❌
            </button>
          </div>

          {/* Séquence de jeu si pas fini */}
          {!quizFinished ? (
            <div>
              {/* Questionnaire progress bar */}
              <div style={styles.progressContainer}>
                <div style={styles.progressText}>
                  <span>Question {currentQuestionIndex + 1} de {activeQuiz.questions.length}</span>
                  <span>Score : {score} pts</span>
                </div>
                <div style={styles.progressBarBg}>
                  <div
                    style={{
                      ...styles.progressBarFill,
                      width: `${((currentQuestionIndex + 1) / activeQuiz.questions.length) * 100}%`
                    }}
                  />
                </div>
              </div>

              {/* Encadré Question */}
              <div style={styles.questionCard}>
                <h3 style={styles.questionText}>
                  {activeQuiz.questions[currentQuestionIndex].question}
                </h3>

                <div style={styles.optionsList}>
                  {activeQuiz.questions[currentQuestionIndex].options.map((option, idx) => {
                    // Calcul des styles d'affichage des options
                    let optionStyle = { ...styles.optionButton };
                    let optionIcon = "⚪";

                    if (isAnswered) {
                      const isOptionCorrect = idx === activeQuiz.questions[currentQuestionIndex].correctAnswerIndex;
                      const isOptionSelected = idx === selectedAnswerIndex;

                      if (isOptionCorrect) {
                        optionStyle.backgroundColor = "#D1FAE5";
                        optionStyle.borderColor = "#10B981";
                        optionStyle.color = "#047857";
                        optionIcon = "🟢"; // Correct
                      } else if (isOptionSelected) {
                        optionStyle.backgroundColor = "#FEE2E2";
                        optionStyle.borderColor = "#EF4444";
                        optionStyle.color = "#B91C1C";
                        optionIcon = "🔴"; // Erreur
                      } else {
                        optionStyle.opacity = 0.5;
                      }
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectAnswer(idx)}
                        disabled={isAnswered}
                        style={optionStyle}
                      >
                        <span style={styles.optionIcon}>{optionIcon}</span>
                        <span style={styles.optionText}>{option}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Explication en temps réel après réponse */}
                {isAnswered && (
                  <div style={styles.feedbackSection}>
                    <div style={{
                      ...styles.feedbackHeading,
                      color: selectedAnswerIndex === activeQuiz.questions[currentQuestionIndex].correctAnswerIndex ? "#047857" : "#B91C1C"
                    }}>
                      {selectedAnswerIndex === activeQuiz.questions[currentQuestionIndex].correctAnswerIndex ? (
                        "🌟 Excellente réponse ! Bravo."
                      ) : (
                        "✍️ Oups ! Ce n'est pas la bonne réponse."
                      )}
                    </div>
                    <p style={styles.explanationText}>
                      <strong>Explication pédagogique :</strong> {activeQuiz.questions[currentQuestionIndex].explanation || "La méthodologie d'exercice requiert la mise en application du cours officiel rédigé par l'INE."}
                    </p>
                    <button
                      onClick={handleNextQuestion}
                      style={styles.nextButton}
                    >
                      {currentQuestionIndex >= activeQuiz.questions.length - 1 ? "🎉 Terminer et valider" : "Continuer ➡️"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* FIN DU QUIZ - ÉCRAN DE RÉSULTATS */
            <div style={styles.resultsCard}>
              <span style={{ fontSize: "64px" }}>🏆</span>
              <h2 style={styles.resultsTitle}>Quiz complété !</h2>
              <p style={styles.resultsSubtitle}>
                Vos résultats ont été transmis avec intérêt à vos enseignants de l'Institut National de l'Éducation de Guinée.
              </p>

              {/* GOGO DU SCORE */}
              <div style={styles.scoreContainer}>
                <div style={styles.scoreValue}>{score} / {activeQuiz.questions.length}</div>
                <div style={styles.scoreLabel}>Note obtenue à la session</div>
              </div>

              {/* DIAGNOSTIC PEDAGOGIQUE */}
              <div style={styles.diagnosticBanner}>
                {score === activeQuiz.questions.length ? (
                  <strong style={{ color: "#047857" }}>🏅 Score Parfait ! Étoile de la Nation de Guinée.</strong>
                ) : score >= activeQuiz.questions.length * 0.7 ? (
                  <strong style={{ color: "#009460" }}>🟢 Niveau Satisfaisant ! Excellentes notions d'études.</strong>
                ) : score >= activeQuiz.questions.length * 0.5 ? (
                  <strong style={{ color: "#FCD116" }}>🟡 Examen Validé, révisez quelques points de vigilance.</strong>
                ) : (
                  <strong style={{ color: "#CE1126" }}>🔴 Niveau à renforcer, n'hésitez pas à redemander l'aide de l'IA.</strong>
                )}
              </div>

              <div style={styles.firestoreStatus}>
                {savingResult ? (
                  <span>Saving score to cloud Firestore...</span>
                ) : saveSuccess ? (
                  <span style={{ color: "#047857" }}>✅ Score sauvegardé en direct et cumulé pour vos badges nationaux !</span>
                ) : (
                  <span style={{ color: "#6B7280" }}>Données locales sauvegardées.</span>
                )}
              </div>

              <div style={styles.resultsActions}>
                <button
                  onClick={() => setActiveQuiz(null)}
                  style={styles.primaryActionButton}
                >
                  Choisir un autre Quiz
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// STYLES CSS DU COMPOSANT
const styles = {
  container: {
    fontFamily: "system-ui, -apple-system, sans-serif",
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "24px",
    color: "#111827",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "32px",
    backgroundColor: "#FFFFFF",
    padding: "24px",
    borderRadius: "16px",
    border: "1px solid #E5E7EB",
    flexWrap: "wrap",
    gap: "16px"
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "16px"
  },
  headerLogo: {
    fontSize: "36px"
  },
  title: {
    fontSize: "24px",
    fontWeight: "800",
    margin: 0,
    color: "#111827"
  },
  subtitle: {
    fontSize: "13px",
    color: "#6B7280",
    margin: "4px 0 0 0",
    lineHeight: "1.4"
  },
  avatarBadge: {
    fontSize: "13.5px",
    fontWeight: "700",
    backgroundColor: "#F3F4F6",
    color: "#1F2937",
    padding: "10px 18px",
    borderRadius: "100px",
    border: "1px solid #E5E7EB"
  },
  tabContainer: {
    display: "flex",
    backgroundColor: "#F3F4F6",
    padding: "6px",
    borderRadius: "12px",
    marginBottom: "32px",
    gap: "8px",
    border: "1px solid #E5E7EB"
  },
  tabButton: {
    flex: 1,
    border: "none",
    borderRadius: "8px",
    padding: "14px 20px",
    fontSize: "14px",
    cursor: "pointer",
    transition: "all 0.15s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px"
  },
  errorBanner: {
    backgroundColor: "#FEF2F2",
    border: "1px solid #FCA5A5",
    color: "#B91C1C",
    padding: "16px",
    borderRadius: "12px",
    fontSize: "14px",
    fontWeight: "600",
    marginBottom: "24px",
  },
  formContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "24px"
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "32px",
    border: "1px solid #E5E7EB",
    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.02)"
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "28px"
  },
  cardTitle: {
    fontSize: "19px",
    fontWeight: "800",
    lineHeight: "1",
    margin: 0,
    color: "#111827"
  },
  cardSubtitle: {
    fontSize: "12.5px",
    color: "#6B7280",
    margin: "4px 0 0 0",
    lineHeight: "1.4"
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px"
  },
  formRow: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap"
  },
  formGroup: {
    flex: 1,
    minWidth: "240px",
    display: "flex",
    flexDirection: "column",
    gap: "6px"
  },
  label: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#374151"
  },
  select: {
    padding: "12px 14px",
    borderRadius: "8px",
    border: "1px solid #E5E7EB",
    backgroundColor: "#FFFFFF",
    fontSize: "14px",
    color: "#1F2937",
    cursor: "pointer",
    outline: "none",
  },
  input: {
    padding: "12px 14px",
    borderRadius: "8px",
    border: "1px solid #E5E7EB",
    fontSize: "14px",
    color: "#1F2937",
    outline: "none",
    width: "100%",
    boxSizing: "border-box"
  },
  inputHint: {
    fontSize: "11px",
    color: "#9CA3AF"
  },
  generateButton: {
    padding: "14px 24px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#009460",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "background 0.2s",
    boxShadow: "0 2px 4px rgba(0,148,96,0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginTop: "12px"
  },
  tipBox: {
    display: "flex",
    backgroundColor: "#F0FDF4",
    border: "1px solid #BBF7D0",
    color: "#166534",
    padding: "18px 24px",
    borderRadius: "12px",
    gap: "14px",
    alignItems: "flex-start"
  },
  teacherQuizzesSection: {
    display: "flex",
    flexDirection: "column",
    gap: "24px"
  },
  emptyStateContainer: {
    textAlign: "center",
    padding: "64px 32px",
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    border: "1px solid #E5E7EB",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  quizzesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
    gap: "24px"
  },
  quizCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    border: "1px solid #E5E7EB",
    padding: "20px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
    display: "flex",
    flexDirection: "column"
  },
  quizCardHeader: {
    display: "flex",
    gap: "8px",
    marginBottom: "12px"
  },
  subjectTag: {
    fontSize: "11px",
    fontWeight: "800",
    color: "#CE1126",
    backgroundColor: "#FEF2F2",
    padding: "2px 8px",
    borderRadius: "100px"
  },
  levelTag: {
    fontSize: "11px",
    fontWeight: "800",
    color: "#2563EB",
    backgroundColor: "#EFF6FF",
    padding: "2px 8px",
    borderRadius: "100px"
  },
  quizCardTitle: {
    fontSize: "16px",
    fontWeight: "700",
    margin: "0 0 8px 0",
    color: "#111827",
    lineHeight: "1.4"
  },
  quizCardCount: {
    fontSize: "12.5px",
    color: "#6B7280",
    margin: "0 0 20px 0"
  },
  quizCardFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderTop: "1px solid #F3F4F6",
    paddingTop: "14px",
    marginTop: "auto"
  },
  authorBadge: {
    fontSize: "11px",
    color: "#4B5563",
    maxWidth: "180px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis"
  },
  playButton: {
    padding: "8px 16px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#CE1126",
    color: "#FFFFFF",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
  },
  loader: {
    fontSize: "15px",
    color: "#4B5563"
  },
  quizPlayContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    border: "1px solid #E5E7EB",
    padding: "32px",
    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.02)"
  },
  playHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottom: "1px solid #F3F4F6",
    paddingBottom: "16px",
    marginBottom: "24px",
    flexWrap: "wrap",
    gap: "12px"
  },
  playSubjectBadge: {
    fontSize: "11px",
    fontWeight: "800",
    color: "#009460",
    backgroundColor: "#D1FAE5",
    padding: "4px 10px",
    borderRadius: "100px",
  },
  playTitle: {
    fontSize: "20px",
    fontWeight: "800",
    margin: "8px 0 0 0",
    color: "#111827"
  },
  quitButton: {
    padding: "8px 14px",
    borderRadius: "6px",
    border: "1px solid #E5E7EB",
    backgroundColor: "#FFFFFF",
    fontSize: "12px",
    fontWeight: "700",
    color: "#4B5563",
    cursor: "pointer",
  },
  progressContainer: {
    marginBottom: "24px"
  },
  progressText: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "12px",
    fontWeight: "700",
    color: "#4B5563",
    marginBottom: "6px"
  },
  progressBarBg: {
    height: "6px",
    backgroundColor: "#F3F4F6",
    borderRadius: "100px",
    overflow: "hidden"
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#009460",
    borderRadius: "1000px",
    transition: "width 0.3s"
  },
  questionCard: {
    display: "flex",
    flexDirection: "column",
    gap: "20px"
  },
  questionText: {
    fontSize: "18px",
    fontWeight: "700",
    margin: "0 0 10px 0"
  },
  optionsList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },
  optionButton: {
    display: "flex",
    alignItems: "center",
    padding: "16px",
    borderRadius: "10px",
    border: "1px solid #E5E7EB",
    backgroundColor: "#FFFFFF",
    cursor: "pointer",
    textAlign: "left",
    gap: "12px",
    transition: "all 0.15s ease",
    minHeight: "48px"
  },
  optionIcon: {
    fontSize: "16px"
  },
  optionText: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#1F2937"
  },
  feedbackSection: {
    marginTop: "20px",
    backgroundColor: "#F9FAFB",
    padding: "20px",
    borderRadius: "12px",
    border: "1px solid #E5E7EB"
  },
  feedbackHeading: {
    fontSize: "15px",
    fontWeight: "800",
    marginBottom: "6px"
  },
  explanationText: {
    fontSize: "13px",
    color: "#4B5563",
    lineHeight: "1.5",
    margin: "0 0 16px 0"
  },
  nextButton: {
    padding: "10px 20px",
    backgroundColor: "#1F2937",
    color: "#FFFFFF",
    borderRadius: "6px",
    border: "none",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
  },
  resultsCard: {
    textAlign: "center",
    padding: "40px 20px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center"
  },
  resultsTitle: {
    fontSize: "24px",
    fontWeight: "800",
    margin: "16px 0 4px 0",
    color: "#111827"
  },
  resultsSubtitle: {
    fontSize: "13px",
    color: "#6B7280",
    margin: "0 0 24px 0",
    maxWidth: "500px",
    lineHeight: "1.5"
  },
  scoreContainer: {
    backgroundColor: "#F3F4F6",
    padding: "20px 40px",
    borderRadius: "16px",
    border: "1px solid #E5E7EB",
    marginBottom: "20px"
  },
  scoreValue: {
    fontSize: "36px",
    fontWeight: "900",
    color: "#111827"
  },
  scoreLabel: {
    fontSize: "12px",
    color: "#6B7280",
    fontWeight: "700",
    textTransform: "uppercase",
    marginTop: "4px"
  },
  diagnosticBanner: {
    fontSize: "14px",
    marginBottom: "16px",
  },
  firestoreStatus: {
    fontSize: "12px",
    fontWeight: "600",
    marginBottom: "28px"
  },
  resultsActions: {
    display: "flex",
    gap: "12px"
  },
  primaryActionButton: {
    padding: "12px 24px",
    backgroundColor: "#009460",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 2px 4px rgba(0,148,96,0.15)"
  }
};
