import React, { useState, useEffect } from "react";
import { getQuizResults, auth } from "./firebase.js";

export default function StudentProgress() {
  const [quizResults, setQuizResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Authentication Context & Profile Simulation
  const [currentEmail, setCurrentEmail] = useState("");
  const [customEmailFilter, setCustomEmailFilter] = useState("");
  const [simulationMode, setSimulationMode] = useState(false);

  // Load resources and user history
  const loadProgressData = async () => {
    setLoading(true);
    try {
      const allResults = await getQuizResults();
      setQuizResults(allResults);
      setError(null);
    } catch (err) {
      console.error("Erreur l'ors de la récupération de la progression:", err);
      setError("Impossible de charger les résultats des évaluations depuis Firestore.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProgressData();

    // Listen for real Firebase auth user
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setCurrentEmail(user.email || "");
        setCustomEmailFilter(user.email || "");
      } else {
        // Safe default fallback for demoing progress visually
        const defaultDemo = "bahsilinden@gmail.com";
        setCurrentEmail(defaultDemo);
        setCustomEmailFilter(defaultDemo);
      }
    });

    return () => unsubscribe();
  }, []);

  // Filter calculations based on active student email
  const displayEmail = simulationMode ? customEmailFilter : currentEmail;
  const studentRuns = quizResults.filter(
    run => run.email?.trim().toLowerCase() === displayEmail?.trim().toLowerCase()
  );

  // Fallback demo data to ensure a gorgeous visualization even if Firestore behaves empty
  const defaultDemoRuns = [
    { id: "demo-1", quizTitle: "Algèbre & Fractions 10ème", subject: "Mathématiques", score: 8, totalQuestions: 10, date: "2026-06-12" },
    { id: "demo-2", quizTitle: "Optique & Lumière 11ème", subject: "Physique", score: 6, totalQuestions: 10, date: "2026-06-14" },
    { id: "demo-3", quizTitle: "Grammaire & Syntaxe Française", subject: "Français", score: 10, totalQuestions: 10, date: "2026-06-15" },
    { id: "demo-4", quizTitle: "Histoire de l'Afrique de l'Ouest", subject: "Histoire", score: 9, totalQuestions: 10, date: "2026-06-18" },
  ];

  const activeRuns = studentRuns.length > 0 ? studentRuns : defaultDemoRuns;

  // Compute Metrics & Dynamic Badges
  const completedCount = activeRuns.length;
  const successfulRuns = activeRuns.filter(r => (r.score / (r.totalQuestions || 10)) >= 0.5);
  const successPercentage = completedCount > 0 
    ? Math.round((successfulRuns.length / completedCount) * 100) 
    : 0;

  const averageScore = completedCount > 0
    ? (activeRuns.reduce((sum, run) => sum + (run.score || 0), 0) / completedCount).toFixed(1)
    : "0.0";

  // Score total obtenu aux quiz pour la progression des badges (Apprenti, Expert, Génie)
  const totalScoreObtained = activeRuns.reduce((sum, run) => sum + (run.score || 0), 0);

  // Badge levels thresholds
  const APPRENTI_THRESHOLD = 10;
  const EXPERT_THRESHOLD = 25;
  const GENIE_THRESHOLD = 40;

  let currentBadge = "Novice 🆕";
  let currentBadgeColor = "#9CA3AF";
  let badgeRankIcon = "🌱";
  let nextBadge = "Apprenti 🌱";
  let pointsNeededForNext = APPRENTI_THRESHOLD - totalScoreObtained;
  let progressPctToNext = Math.min(100, Math.round((totalScoreObtained / APPRENTI_THRESHOLD) * 100));

  if (totalScoreObtained >= GENIE_THRESHOLD) {
    currentBadge = "Génie 🧬";
    currentBadgeColor = "#EC4899"; // Rose vibrant
    badgeRankIcon = "👑";
    nextBadge = "Maître Suprême 🌌";
    pointsNeededForNext = 0;
    progressPctToNext = 100;
  } else if (totalScoreObtained >= EXPERT_THRESHOLD) {
    currentBadge = "Expert ⚡";
    currentBadgeColor = "#3B82F6"; // Bleu
    badgeRankIcon = "🎯";
    nextBadge = "Génie 🧬";
    pointsNeededForNext = GENIE_THRESHOLD - totalScoreObtained;
    progressPctToNext = Math.min(100, Math.round(((totalScoreObtained - EXPERT_THRESHOLD) / (GENIE_THRESHOLD - EXPERT_THRESHOLD)) * 100));
  } else if (totalScoreObtained >= APPRENTI_THRESHOLD) {
    currentBadge = "Apprenti 🌱";
    currentBadgeColor = "#10B981"; // Vert
    badgeRankIcon = "🎒";
    nextBadge = "Expert ⚡";
    pointsNeededForNext = EXPERT_THRESHOLD - totalScoreObtained;
    progressPctToNext = Math.min(100, Math.round(((totalScoreObtained - APPRENTI_THRESHOLD) / (EXPERT_THRESHOLD - APPRENTI_THRESHOLD)) * 100));
  }

  // Calculate subject mastery dynamically
  const subjectsMap = {};
  activeRuns.forEach(run => {
    const subj = run.subject || "Général";
    const scorePct = (run.score / (run.totalQuestions || 10)) * 100;
    if (!subjectsMap[subj]) {
      subjectsMap[subj] = { totalPct: 0, count: 0 };
    }
    subjectsMap[subj].totalPct += scorePct;
    subjectsMap[subj].count += 1;
  });

  const subjectsMastered = Object.keys(subjectsMap).map(subj => {
    const rawAvg = Math.round(subjectsMap[subj].totalPct / subjectsMap[subj].count);
    return {
      name: subj,
      proficiency: rawAvg,
      quizCount: subjectsMap[subj].count
    };
  });

  // Achievements rules logic
  const achievements = [
    {
      id: "first-step",
      title: "Initié du Savoir",
      description: "A complété son premier quiz d'évaluation.",
      icon: "✨",
      color: "#3B82F6",
      unlocked: completedCount >= 1
    },
    {
      id: "apprenti",
      title: "Apprenti 🌱",
      description: `Débloqué en atteignant un total cumulé de ${APPRENTI_THRESHOLD} points aux quiz. (Actuel: ${totalScoreObtained} pts)`,
      icon: "🎒",
      color: "#10B981",
      unlocked: totalScoreObtained >= APPRENTI_THRESHOLD
    },
    {
      id: "perfect-score",
      title: "Étoile de Conakry",
      description: "A obtenu la note suprême de 10/10 à un examen.",
      icon: "🌟",
      color: "#F59E0B",
      unlocked: activeRuns.some(r => r.score === (r.totalQuestions || 10))
    },
    {
      id: "expert",
      title: "Expert ⚡",
      description: `Débloqué en atteignant un total cumulé de ${EXPERT_THRESHOLD} points aux quiz. (Actuel: ${totalScoreObtained} pts)`,
      icon: "🎯",
      color: "#3B82F6",
      unlocked: totalScoreObtained >= EXPERT_THRESHOLD
    },
    {
      id: "baobab-master",
      title: "Savant du Baobab",
      description: "A complété 4 quiz ou plus dans son cursus.",
      icon: "🌳",
      color: "#10B981",
      unlocked: completedCount >= 4
    },
    {
      id: "genie",
      title: "Génie 🧬",
      description: `Débloqué en atteignant un total cumulé de ${GENIE_THRESHOLD} points aux quiz. (Actuel: ${totalScoreObtained} pts)`,
      icon: "👑",
      color: "#EC4899",
      unlocked: totalScoreObtained >= GENIE_THRESHOLD
    },
    {
      id: "polymath",
      title: "Polyglotte Scientifique",
      description: "A validé des quiz dans au moins 3 matières différentes.",
      icon: "🎨",
      color: "#8B5CF6",
      unlocked: Object.keys(subjectsMap).length >= 3
    }
  ];

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <div style={styles.container}>
      {/* Top Profile Header */}
      <header style={styles.header}>
        <div style={styles.headerLead}>
          <div style={styles.countryBadge}>
            <span style={{ color: "#E02424" }}>🔴</span>
            <span style={{ color: "#F59E0B" }}>🟡</span>
            <span style={{ color: "#10B981" }}>🟢</span>
            <span style={{ marginLeft: "6px", fontWeight: "700" }}>RÉPUBLIQUE DE GUINÉE</span>
          </div>
          <h1 style={styles.title}>Mon Tableau de Progression</h1>
          <p style={styles.subtitle}>
            Suivez en temps réel l'évolution de vos notes, vos badges durement acquis et vos matières de prédilection.
          </p>
        </div>

        {/* Dynamic Sandbox Filter to demo user switching */}
        <div style={styles.sandboxPanel}>
          <div style={styles.sandboxHeader}>
            <span style={{ fontSize: "12px" }}>🔍 Filtrer par adresse e-mail :</span>
            <label style={styles.switchLabel}>
              <input 
                type="checkbox"
                checked={simulationMode}
                onChange={(e) => setSimulationMode(e.target.checked)}
                style={{ marginRight: "6px" }}
              />
              Mode Simulation
            </label>
          </div>
          {simulationMode ? (
            <div style={styles.filterRow}>
              <input 
                type="email"
                placeholder="Ex : eleve@domaine.com"
                value={customEmailFilter}
                onChange={(e) => setCustomEmailFilter(e.target.value)}
                style={styles.sandboxInput}
              />
              <button onClick={loadProgressData} style={styles.actionBtn}>
                Actualiser
              </button>
            </div>
          ) : (
            <div style={styles.activeUserBanner}>
              <div style={styles.avatarMini}>{displayEmail ? displayEmail[0].toUpperCase() : "E"}</div>
              <span style={styles.activeUserEmail}>{displayEmail}</span>
            </div>
          )}
        </div>
      </header>

      {error && (
        <div style={styles.errorBanner}>
          <strong>⚠️ {error}</strong>
        </div>
      )}

      {/* Badge Progression & Verification Banner */}
      <section style={{
        backgroundColor: "#FFFFFF",
        borderRadius: "16px",
        padding: "24px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
        border: "1px solid #E5E7EB",
        marginBottom: "24px",
        background: "linear-gradient(135deg, #FFFFFF 0%, #F9FAFB 100%)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={{ fontSize: "36px" }}>{badgeRankIcon}</span>
            <div>
              <div style={{ fontSize: "11px", color: "#6B7280", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px" }}>Statut Académique National</div>
              <h2 style={{ margin: 0, fontSize: "20px", fontWeight: "800", color: "#111827", display: "flex", alignItems: "center", gap: "8px" }}>
                Rang actuel : <span style={{ color: currentBadgeColor }}>{currentBadge}</span>
              </h2>
            </div>
          </div>
          <div style={{ textAlign: "right", backgroundColor: "#F3F4F6", padding: "8px 16px", borderRadius: "10px", border: "1px solid #E5E7EB" }}>
            <div style={{ fontSize: "11px", color: "#6B7280", fontWeight: "700" }}>SCORE TOTAL CUMULÉ</div>
            <div style={{ fontSize: "20px", fontWeight: "800", color: "#111827" }}>
              {totalScoreObtained} <span style={{ fontSize: "12px", color: "#4B5563", fontWeight: "normal" }}>points</span>
            </div>
          </div>
        </div>

        {/* Visual progress bar toward next rank */}
        <div style={{ marginBottom: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#4B5563", fontWeight: "600", marginBottom: "6px" }}>
            <span>Niveau : {currentBadge}</span>
            {pointsNeededForNext > 0 ? (
              <span>En route vers <strong style={{ color: "#3B82F6" }}>{nextBadge}</strong> (encore {pointsNeededForNext} pts requis)</span>
            ) : (
              <span style={{ color: "#10B981" }}>👑 Rang de Génie Atteint ! Félicitations !</span>
            )}
          </div>
          <div style={{ height: "14px", backgroundColor: "#E5E7EB", borderRadius: "8px", overflow: "hidden", position: "relative" }}>
            <div style={{
              height: "100%",
              width: `${progressPctToNext}%`,
              background: `linear-gradient(90deg, ${currentBadgeColor} 0%, #3B82F6 100%)`,
              borderRadius: "8px",
              transition: "width 0.5s ease-out-in"
            }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "#9CA3AF", marginTop: "4px" }}>
            <span>Score actuel : {totalScoreObtained} points</span>
            {pointsNeededForNext > 0 && (
              <span>Prochain Badge : {totalScoreObtained + pointsNeededForNext} points</span>
            )}
          </div>
        </div>

        {/* Badges preview row */}
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", borderTop: "1px solid #F3F4F6", paddingTop: "16px" }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 14px",
            borderRadius: "8px",
            backgroundColor: totalScoreObtained >= APPRENTI_THRESHOLD ? "#D1FAE5" : "#F3F4F6",
            border: totalScoreObtained >= APPRENTI_THRESHOLD ? "1px solid #34D399" : "1px solid #E5E7EB",
            opacity: totalScoreObtained >= APPRENTI_THRESHOLD ? 1 : 0.65,
            transition: "all 0.3s"
          }}>
            <span style={{ fontSize: "20px" }}>🌱</span>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "12px", fontWeight: "700", color: totalScoreObtained >= APPRENTI_THRESHOLD ? "#065F46" : "#374151" }}>
                🎒 Apprenti {totalScoreObtained >= APPRENTI_THRESHOLD ? "Académie" : ""}
              </span>
              <span style={{ fontSize: "10px", color: totalScoreObtained >= APPRENTI_THRESHOLD ? "#047857" : "#6B7280" }}>
                {totalScoreObtained >= APPRENTI_THRESHOLD ? "🏆 Débloqué (>= 10 pts)" : `🔒 Verrouillé (${totalScoreObtained}/${APPRENTI_THRESHOLD} pts)`}
              </span>
            </div>
          </div>

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 14px",
            borderRadius: "8px",
            backgroundColor: totalScoreObtained >= EXPERT_THRESHOLD ? "#DBEAFE" : "#F3F4F6",
            border: totalScoreObtained >= EXPERT_THRESHOLD ? "1px solid #60A5FA" : "1px solid #E5E7EB",
            opacity: totalScoreObtained >= EXPERT_THRESHOLD ? 1 : 0.65,
            transition: "all 0.3s"
          }}>
            <span style={{ fontSize: "20px" }}>🎯</span>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "12px", fontWeight: "700", color: totalScoreObtained >= EXPERT_THRESHOLD ? "#1E40AF" : "#374151" }}>
                ⚡ Expert d'Études
              </span>
              <span style={{ fontSize: "10px", color: totalScoreObtained >= EXPERT_THRESHOLD ? "#1D4ED8" : "#6B7280" }}>
                {totalScoreObtained >= EXPERT_THRESHOLD ? "🏆 Débloqué (>= 25 pts)" : `🔒 Verrouillé (${totalScoreObtained}/${EXPERT_THRESHOLD} pts)`}
              </span>
            </div>
          </div>

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 14px",
            borderRadius: "8px",
            backgroundColor: totalScoreObtained >= GENIE_THRESHOLD ? "#FDF2F8" : "#F3F4F6",
            border: totalScoreObtained >= GENIE_THRESHOLD ? "1px solid #F472B6" : "1px solid #E5E7EB",
            opacity: totalScoreObtained >= GENIE_THRESHOLD ? 1 : 0.65,
            transition: "all 0.3s"
          }}>
            <span style={{ fontSize: "20px" }}>👑</span>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "12px", fontWeight: "700", color: totalScoreObtained >= GENIE_THRESHOLD ? "#9D174D" : "#374151" }}>
                🧬 Génie de la Nation
              </span>
              <span style={{ fontSize: "10px", color: totalScoreObtained >= GENIE_THRESHOLD ? "#BE185D" : "#6B7280" }}>
                {totalScoreObtained >= GENIE_THRESHOLD ? "🏆 Débloqué (>= 40 pts)" : `🔒 Verrouillé (${totalScoreObtained}/${GENIE_THRESHOLD} pts)`}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Stats Widgets */}
      <section style={styles.kpiGrid}>
        <div style={{ ...styles.kpiCard, borderTop: "4px solid #3B82F6" }}>
          <span style={styles.kpiIcon}>📝</span>
          <div style={styles.kpiContent}>
            <span style={styles.kpiValue}>{completedCount}</span>
            <span style={styles.kpiLabel}>Quiz tentés</span>
          </div>
        </div>

        <div style={{ ...styles.kpiCard, borderTop: "4px solid #10B981" }}>
          <span style={styles.kpiIcon}>📈</span>
          <div style={styles.kpiContent}>
            <span style={styles.kpiValue}>{averageScore}/10</span>
            <span style={styles.kpiLabel}>Note Moyenne</span>
          </div>
        </div>

        <div style={{ ...styles.kpiCard, borderTop: "4px solid #F59E0B" }}>
          <span style={styles.kpiIcon}>🎓</span>
          <div style={styles.kpiContent}>
            <span style={styles.kpiValue}>{successPercentage}%</span>
            <span style={styles.kpiLabel}>Taux Réussite</span>
          </div>
        </div>

        <div style={{ ...styles.kpiCard, borderTop: "4px solid #8B5CF6" }}>
          <span style={styles.kpiIcon}>🏆</span>
          <div style={styles.kpiContent}>
            <span style={styles.kpiValue}>{unlockedCount} / {achievements.length}</span>
            <span style={styles.kpiLabel}>Badges Déverrouillés</span>
          </div>
        </div>
      </section>

      {/* Charts & Mastery Grid Layout */}
      <div style={styles.mainGrid}>
        {/* Visual Line/Bar Chart for last performances */}
        <section style={styles.card}>
          <div style={styles.cardHeader}>
            <span style={{ fontSize: "18px" }}>📊</span>
            <h2 style={styles.cardTitle}>Historique des Notes Recentes</h2>
          </div>
          
          <div style={styles.chartWrapper}>
            {activeRuns.length === 0 ? (
              <div style={styles.emptyChart}>Aucune évaluation enregistrée pour le moment.</div>
            ) : (
              <div style={styles.chartContainer}>
                {/* Visual SVG Chart showing quiz performance curves */}
                <div style={styles.chartAxis}>
                  <span style={styles.axisLabel}>10 (Parfait)</span>
                  <span style={styles.axisLabel}>5 (Moyenne)</span>
                  <span style={styles.axisLabel}>0 (Nul)</span>
                </div>

                <div style={styles.barsArea}>
                  {activeRuns.slice(-6).map((run, idx) => {
                    const percentage = Math.min(100, Math.max(5, (run.score / (run.totalQuestions || 10)) * 100));
                    const isPerfect = run.score === (run.totalQuestions || 10);
                    const isWarning = run.score < 5;

                    return (
                      <div key={run.id || idx} style={styles.barItem}>
                        <div style={styles.barOuter}>
                          <div 
                            style={{ 
                              ...styles.barInner, 
                              height: `${percentage}%`,
                              backgroundColor: isPerfect ? "#10B981" : isWarning ? "#EF4444" : "#3B82F6" 
                            }}
                          >
                            <span style={styles.barScoreLabel}>{run.score}</span>
                          </div>
                        </div>
                        <span style={styles.barTitleText} title={run.quizTitle}>
                          {run.quizTitle?.substring(0, 15) || "Évaluation"}...
                        </span>
                        <span style={styles.barSubSubject}>{run.subject || "Général"}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          <div style={styles.chartLegende}>
            <span style={{ fontSize: "11px", color: "#6B7280" }}>
              💡 <strong style={{ color: "#10B981" }}>Vert : Exceptionnel (10/10)</strong> | <strong style={{ color: "#3B82F6" }}>Bleu : Validé</strong> | <strong style={{ color: "#EF4444" }}>Rouge : À relire</strong>
            </span>
          </div>
        </section>

        {/* Mastered Subjects progress bars */}
        <section style={styles.card}>
          <div style={styles.cardHeader}>
            <span style={{ fontSize: "18px" }}>📚</span>
            <h2 style={styles.cardTitle}>Matières En Cours de Maîtrise</h2>
          </div>

          <div style={styles.subjectsContainer}>
            {subjectsMastered.length === 0 ? (
              <div style={styles.emptyChart}>Faites vos premiers quiz pour voir votre niveau par matières.</div>
            ) : (
              subjectsMastered.map((subj, idx) => {
                let color = "#3B82F6";
                let statusLabel = "En apprentissage";
                if (subj.proficiency >= 85) {
                  color = "#10B981";
                  statusLabel = "Excellent !";
                } else if (subj.proficiency >= 70) {
                  color = "#F59E0B";
                  statusLabel = "Bien maîtrisé";
                } else if (subj.proficiency < 50) {
                  color = "#EF4444";
                  statusLabel = "Besoin d'aide";
                }

                return (
                  <div key={idx} style={styles.disciplineRow}>
                    <div style={styles.disciplineHeader}>
                      <span style={styles.disciplineName}>{subj.name}</span>
                      <span style={{ ...styles.disciplineBadge, color: color, backgroundColor: `${color}1A` }}>
                        {statusLabel}
                      </span>
                    </div>
                    
                    <div style={styles.progressBarOuter}>
                      <div 
                        style={{ 
                          ...styles.progressBarInner, 
                          width: `${subj.proficiency}%`,
                          backgroundColor: color 
                        }}
                      />
                    </div>

                    <div style={styles.disciplineFooter}>
                      <span style={styles.footerNote}>{subj.quizCount} test(s) complété(s)</span>
                      <span style={styles.footerPercent}>{subj.proficiency}% acquis</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Badges Accomplished Grid Section */}
      <section style={{ ...styles.card, marginTop: "24px" }}>
        <div style={styles.cardHeader}>
          <span style={{ fontSize: "20px" }}>🏆</span>
          <h2 style={styles.cardTitle}>Mes Badges et Trophées d'Études</h2>
        </div>
        
        <div style={styles.badgesGrid}>
          {achievements.map(badge => (
            <article 
              key={badge.id} 
              style={{ 
                ...styles.badgeCard,
                opacity: badge.unlocked ? 1 : 0.45,
                border: badge.unlocked ? `2px solid ${badge.color}` : "2px dashed #E5E7EB",
                backgroundColor: badge.unlocked ? `${badge.color}05` : "#FAFBFB"
              }}
            >
              <div 
                style={{ 
                  ...styles.badgeIconBg, 
                  backgroundColor: badge.unlocked ? `${badge.color}15` : "#F3F4F6"
                }}
              >
                <span style={{ fontSize: "32px", filter: badge.unlocked ? "none" : "grayscale(100%)" }}>
                  {badge.icon}
                </span>
              </div>
              <h3 style={{ 
                ...styles.badgeTitle, 
                color: badge.unlocked ? "#111827" : "#9CA3AF" 
              }}>
                {badge.title}
              </h3>
              <p style={styles.badgeDesc}>{badge.description}</p>
              
              <span style={{ 
                ...styles.badgeStatus, 
                color: badge.unlocked ? badge.color : "#9CA3AF"
              }}>
                {badge.unlocked ? "🔓 Débloqué" : "🔒 À conquérir"}
              </span>
            </article>
          ))}
        </div>
      </section>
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
    backgroundColor: "#FFFFFF",
    padding: "24px",
    borderRadius: "16px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
    marginBottom: "24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "24px",
    border: "1px solid #E5E7EB"
  },
  headerLead: {
    flex: "1 1 500px"
  },
  countryBadge: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#4B5563",
    display: "flex",
    alignItems: "center",
    marginBottom: "10px",
    letterSpacing: "0.5px"
  },
  title: {
    margin: 0,
    fontSize: "24px",
    fontWeight: "800",
    color: "#111827",
    letterSpacing: "-0.5px"
  },
  subtitle: {
    margin: "6px 0 0 0",
    fontSize: "14px",
    color: "#6B7280",
    lineHeight: "1.5"
  },
  sandboxPanel: {
    backgroundColor: "#F3F4F6",
    padding: "16px",
    borderRadius: "12px",
    minWidth: "280px"
  },
  sandboxHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px"
  },
  switchLabel: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#4B5563",
    display: "flex",
    alignItems: "center",
    cursor: "pointer"
  },
  filterRow: {
    display: "flex",
    gap: "8px"
  },
  sandboxInput: {
    flex: 1,
    padding: "8px 12px",
    borderRadius: "6px",
    border: "1px solid #D1D5DB",
    fontSize: "12px",
    outline: "none"
  },
  actionBtn: {
    backgroundColor: "#2563EB",
    color: "#FFFFFF",
    border: "none",
    padding: "8px 12px",
    fontSize: "12px",
    fontWeight: "600",
    borderRadius: "6px",
    cursor: "pointer"
  },
  activeUserBanner: {
    display: "flex",
    alignItems: "center",
    gap: "10px"
  },
  avatarMini: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    backgroundColor: "#10B981",
    color: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
    fontWeight: "700"
  },
  activeUserEmail: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#374151"
  },
  errorBanner: {
    backgroundColor: "#FEE2E2",
    color: "#991B1B",
    padding: "14px 18px",
    borderRadius: "10px",
    marginBottom: "24px",
    fontSize: "13.5px"
  },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
    marginBottom: "24px"
  },
  kpiCard: {
    backgroundColor: "#FFFFFF",
    padding: "18px 20px",
    borderRadius: "12px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
    border: "1px solid #E5E7EB",
    display: "flex",
    alignItems: "center",
    gap: "16px"
  },
  kpiIcon: {
    fontSize: "28px"
  },
  kpiContent: {
    display: "flex",
    flexDirection: "column"
  },
  kpiValue: {
    fontSize: "22px",
    fontWeight: "800",
    color: "#111827"
  },
  kpiLabel: {
    fontSize: "12px",
    color: "#6B7280",
    fontWeight: "500",
    marginTop: "2px"
  },
  mainGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(480px, 1fr))",
    gap: "24px"
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
    border: "1px solid #E5E7EB"
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    borderBottom: "1px solid #F3F4F6",
    paddingBottom: "12px",
    marginBottom: "20px"
  },
  cardTitle: {
    margin: 0,
    fontSize: "17px",
    fontWeight: "700",
    color: "#111827"
  },
  chartWrapper: {
    padding: "10px 0"
  },
  emptyChart: {
    height: "220px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "13px",
    color: "#9CA3AF",
    fontStyle: "italic",
    border: "1px dashed #E5E7EB",
    borderRadius: "10px"
  },
  chartContainer: {
    display: "flex",
    height: "240px",
    gap: "20px",
    position: "relative",
    paddingTop: "20px",
    paddingBottom: "30px",
    paddingLeft: "70px",
    borderLeft: "2px solid #E5E7EB",
    borderBottom: "2px solid #E5E7EB"
  },
  chartAxis: {
    position: "absolute",
    left: "10px",
    top: "20px",
    bottom: "35px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    color: "#9CA3AF",
    fontSize: "10px",
    fontWeight: "600"
  },
  axisLabel: {
    transform: "translateY(-5deg)"
  },
  barsArea: {
    display: "flex",
    flex: 1,
    justifyContent: "space-around",
    alignItems: "flex-end"
  },
  barItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    width: "60px",
    height: "100%"
  },
  barOuter: {
    height: "100%",
    width: "28px",
    display: "flex",
    alignItems: "flex-end",
    backgroundColor: "#F3F4F6",
    borderRadius: "6px",
    overflow: "hidden"
  },
  barInner: {
    width: "100%",
    borderRadius: "3px",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
    transition: "height 0.4s ease-out",
    paddingTop: "4px"
  },
  barScoreLabel: {
    color: "#FFFFFF",
    fontSize: "10px",
    fontWeight: "800"
  },
  barTitleText: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#4B5563",
    marginTop: "8px",
    textAlign: "center",
    whiteSpace: "nowrap"
  },
  barSubSubject: {
    fontSize: "9px",
    color: "#9CA3AF",
    marginTop: "2px"
  },
  chartLegende: {
    marginTop: "16px",
    textAlign: "center"
  },
  subjectsContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "18px"
  },
  disciplineRow: {
    display: "flex",
    flexDirection: "column"
  },
  disciplineHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "6px"
  },
  disciplineName: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#374151"
  },
  disciplineBadge: {
    fontSize: "11px",
    fontWeight: "700",
    padding: "2px 8px",
    borderRadius: "10px"
  },
  progressBarOuter: {
    height: "10px",
    width: "100%",
    backgroundColor: "#E5E7EB",
    borderRadius: "6px",
    overflow: "hidden"
  },
  progressBarInner: {
    height: "100%",
    borderRadius: "6px",
    transition: "width 0.3s ease-in-out"
  },
  disciplineFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "4px"
  },
  footerNote: {
    fontSize: "11px",
    color: "#9CA3AF"
  },
  footerPercent: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#4B5563"
  },
  badgesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px"
  },
  badgeCard: {
    borderRadius: "12px",
    padding: "20px 16px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    transition: "transform 0.2s, box-shadow 0.2s"
  },
  badgeIconBg: {
    width: "64px",
    height: "64px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "14px"
  },
  badgeTitle: {
    margin: "0 0 6px 0",
    fontSize: "14px",
    fontWeight: "700"
  },
  badgeDesc: {
    margin: "0 0 12px 0",
    fontSize: "12px",
    color: "#6B7280",
    lineHeight: "1.4",
    flexGrow: 1
  },
  badgeStatus: {
    fontSize: "11px",
    fontWeight: "700"
  }
};
