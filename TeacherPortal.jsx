import React, { useState, useEffect } from "react";
import { 
  getBooks, 
  addBook, 
  deleteBook, 
  uploadResource,
  getQuizResults,
  auth,
  addQuiz
} from "./firebase.js";

export default function TeacherPortal() {
  const [books, setBooks] = useState([]);
  const [quizResults, setQuizResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // User identification (Teacher context)
  const [teacherEmail, setTeacherEmail] = useState("");
  const [teacherName, setTeacherName] = useState("");

  // Dashboard view tab selection
  const [activeTab, setActiveTab] = useState("courses"); // 'courses' or 'quizzes'

  // Publishing resource type selection
  const [resourceType, setResourceType] = useState("file"); // 'file' or 'text'

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    author: "",
    subject: "Mathématiques",
    educationalLevel: "Lycée",
    description: "",
    pageCount: "12",
    pdfUrl: "",
    courseContent: ""
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Quiz Builder states
  const [quizTitle, setQuizTitle] = useState("");
  const [quizSubject, setQuizSubject] = useState("Mathématiques");
  const [quizLevel, setQuizLevel] = useState("Lycée");
  const [quizQuestions, setQuizQuestions] = useState([
    {
      question: "",
      options: ["", "", "", ""],
      correctAnswerIndex: 0,
      explanation: ""
    },
    {
      question: "",
      options: ["", "", "", ""],
      correctAnswerIndex: 0,
      explanation: ""
    },
    {
      question: "",
      options: ["", "", "", ""],
      correctAnswerIndex: 0,
      explanation: ""
    }
  ]);

  const handleQuizSubmit = async (e) => {
    e.preventDefault();
    if (!quizTitle.trim()) {
      alert("Veuillez donner un titre à votre quiz.");
      return;
    }

    // Basic Validation of inputs
    for (let i = 0; i < quizQuestions.length; i++) {
      if (!quizQuestions[i].question.trim()) {
        alert("Veuillez renseigner la question " + (i + 1));
        return;
      }
      for (let j = 0; j < 4; j++) {
        if (!quizQuestions[j] ? false : !quizQuestions[i].options[j].trim()) {
          alert("Veuillez renseigner l'option " + (j + 1) + " de la question " + (i + 1));
          return;
        }
      }
    }

    try {
      const quizPayload = {
        title: quizTitle.trim(),
        subject: quizSubject,
        educationalLevel: quizLevel,
        authorEmail: teacherEmail,
        questions: quizQuestions
      };

      await addQuiz(quizPayload);
      
      // Reset the form
      setQuizTitle("");
      setQuizQuestions([
        { question: "", options: ["", "", "", ""], correctAnswerIndex: 0, explanation: "" },
        { question: "", options: ["", "", "", ""], correctAnswerIndex: 0, explanation: "" },
        { question: "", options: ["", "", "", ""], correctAnswerIndex: 0, explanation: "" }
      ]);
      
      setSuccessMessage("Félicitations ! Votre quiz d'évaluation national a été créé et publié avec succès !");
      setTimeout(() => setSuccessMessage(""), 5000);
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la création du quiz: " + err.message);
    }
  };

  const levels = ["Primaire", "Collège", "Lycée", "Université"];
  const subjects = [
    "Mathématiques", "Physique", "Chimie", "Biologie",
    "Français", "Anglais", "Histoire", "Géographie", "Philosophie", "Informatique"
  ];

  // Retrieve auth user if signed in, or set default teacher credentials for ease of use
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setTeacherEmail(user.email || "bahsilinden@gmail.com");
        setTeacherName(user.displayName || "Enseignant Agréé");
        setFormData(prev => ({ ...prev, author: user.displayName || "Enseignant Agréé" }));
      } else {
        // Fallback default for convenient test sandbox
        setTeacherEmail("bahsilinden@gmail.com");
        setTeacherName("Professeur Diallo");
        setFormData(prev => ({ ...prev, author: "Professeur Diallo" }));
      }
    });

    return () => unsubscribe();
  }, []);

  const loadPortalData = async () => {
    setLoading(true);
    try {
      const [fetchedBooks, fetchedQuizResults] = await Promise.all([
        getBooks(),
        getQuizResults()
      ]);
      setBooks(fetchedBooks);
      setQuizResults(fetchedQuizResults);
      setError(null);
    } catch (err) {
      console.error("Erreur de chargement du portail:", err);
      setError("Impossible d'accéder aux données du catalogue ou des évaluations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortalData();
  }, []);

  const handleExportCSV = () => {
    const dataToExport = quizResults.length > 0 ? quizResults : [
      { email: "diallo.m@ecole.gn", quizTitle: "Algèbre & Fractions 10ème", subject: "Mathématiques", score: 8, totalQuestions: 10, date: "2026-06-12" },
      { email: "barry.a@ecole.gn", quizTitle: "Optique & Lumière 11ème", subject: "Physique", score: 6, totalQuestions: 10, date: "2026-06-14" },
      { email: "camara.s@ecole.gn", quizTitle: "Grammaire & Syntaxe Française", subject: "Français", score: 10, totalQuestions: 10, date: "2026-06-15" },
      { email: "soumah.k@ecole.gn", quizTitle: "Histoire de l'Afrique de l'Ouest", subject: "Histoire", score: 9, totalQuestions: 10, date: "2026-06-18" }
    ];

    const headers = ["Email", "Quiz / Évaluation", "Matière", "Note obtenue", "Total", "Moyenne / 10", "Date"];
    const rows = dataToExport.map(item => [
      item.email || "Anonyme",
      item.quizTitle || "Évaluation Générale",
      item.subject || "Général",
      item.score ?? 0,
      item.totalQuestions ?? 10,
      (((item.score ?? 0) / (item.totalQuestions ?? 10)) * 10).toFixed(1),
      item.date ? new Date(item.date).toLocaleDateString("fr-FR") : new Date().toLocaleDateString("fr-FR")
    ]);

    const csvContent = "\uFEFF" + [headers.join(";"), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(";"))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `statistiques_eleves_enseignant_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    const dataToExport = quizResults.length > 0 ? quizResults : [
      { email: "diallo.m@ecole.gn", quizTitle: "Algèbre & Fractions 10ème", subject: "Mathématiques", score: 8, totalQuestions: 10, date: "2026-06-12" },
      { email: "barry.a@ecole.gn", quizTitle: "Optique & Lumière 11ème", subject: "Physique", score: 6, totalQuestions: 10, date: "2026-06-14" },
      { email: "camara.s@ecole.gn", quizTitle: "Grammaire & Syntaxe Française", subject: "Français", score: 10, totalQuestions: 10, date: "2026-06-15" },
      { email: "soumah.k@ecole.gn", quizTitle: "Histoire de l'Afrique de l'Ouest", subject: "Histoire", score: 9, totalQuestions: 10, date: "2026-06-18" }
    ];

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Veuillez autoriser les fenêtres pop-up.");
      return;
    }

    const totalRuns = dataToExport.length;
    const totalScore = dataToExport.reduce((sum, r) => sum + (r.score ?? 0), 0);
    const totalQuestions = dataToExport.reduce((sum, r) => sum + (r.totalQuestions ?? 10), 0);
    const average = totalQuestions > 0 ? ((totalScore / totalQuestions) * 10).toFixed(1) : "0.0";
    const statusText = parseFloat(average) >= 7.5 ? "Excellent" : parseFloat(average) >= 5.0 ? "Satisfaisant" : "A améliorer";

    printWindow.document.write(`
      <html>
        <head>
          <title>Rapport de Performance d'Apprentissage - Guinée Livres</title>
          <style>
            body { font-family: 'Helvetica Neue', Arial, sans-serif; padding: 40px; color: #1F2937; }
            .flag { display: flex; height: 10px; width: 100%; margin-bottom: 20px; }
            .cr { background-color: #CE1126; flex: 1; }
            .cy { background-color: #FCD116; flex: 1; }
            .cg { background-color: #009460; flex: 1; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #E5E7EB; padding-bottom: 15px; margin-bottom: 30px; }
            .title { font-size: 20px; font-weight: bold; margin: 0; }
            .motto { font-size: 11px; font-weight: bold; color: #4B5563; text-align: right; }
            .stats { display: flex; gap: 20px; margin-bottom: 30px; }
            .stat-card { flex: 1; padding: 15px; background: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 6px; text-align: center; }
            .stat-label { font-size: 10px; text-transform: uppercase; color: #6B7280; font-weight: bold; margin-bottom: 5px; }
            .stat-val { font-size: 18px; font-weight: bold; color: #111827; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 12px; }
            th { background: #111827; color: white; padding: 10px; text-align: left; }
            td { padding: 10px; border-bottom: 1px solid #E5E7EB; }
            tr:nth-child(even) { background-color: #F9FAFB; }
            .adm { color: #065F46; background: #D1FAE5; padding: 2px 6px; border-radius: 10px; font-weight: bold; }
            .rev { color: #991B1B; background: #FEE2E2; padding: 2px 6px; border-radius: 10px; font-weight: bold; }
            .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #9CA3AF; border-top: 1px solid #E5E7EB; padding-top: 15px; }
          </style>
        </head>
        <body>
          <div class="flag"><div class="cr"></div><div class="cy"></div><div class="cg"></div></div>
          <div class="header">
            <div>
              <div class="title">Rapport de Performance d'Apprentissage</div>
              <div style="font-size:12px; color:#6B7280;">Guinée Livres &bull; Portail Enseignants</div>
            </div>
            <div class="motto">
              REPUBLIQUE DE GUINEE<br/>
              <span style="font-size:9px; font-weight:normal;">Généré le \${new Date().toLocaleDateString("fr-FR")}</span>
            </div>
          </div>
          <div class="stats">
            <div class="stat-card"><div class="stat-label">Evaluations</div><div class="stat-val">\${totalRuns}</div></div>
            <div class="stat-card"><div class="stat-label">Note Moyenne</div><div class="stat-val">\${average}/10</div></div>
            <div class="stat-card"><div class="stat-label">Niveau Global</div><div class="stat-val">\${statusText}</div></div>
          </div>
          <h3>Détails des Scores d'Évaluation</h3>
          <table>
            <thead>
              <tr>
                <th>Élève (Email)</th>
                <th>Matière</th>
                <th>Examen Réalisé</th>
                <th>Score</th>
                <th>Pourcentage</th>
                <th>Résultat</th>
              </tr>
            </thead>
            <tbody>
              \${dataToExport.map(row => {
                const pct = Math.round(((row.score ?? 0) / (row.totalQuestions ?? 10)) * 100);
                const score10 = (((row.score ?? 0) / (row.totalQuestions ?? 10)) * 10);
                const isPassed = score10 >= 5.0;
                return `
                  <tr>
                    <td><strong>\${row.email || "Anonyme"}</strong></td>
                    <td>\${row.subject || "Général"}</td>
                    <td>\${row.quizTitle || "Évaluation"}</td>
                    <td>\${row.score} / \sub000\${row.totalQuestions ?? 10}</td>
                    <td>\${pct}%</td>
                    <td><span class="\${isPassed ? 'adm' : 'rev'}">\${isPassed ? 'Admis' : 'A revoir'}</span></td>
                  </tr>
                `;
              }).join("").replace(/\\sub000/g, '')}
            </tbody>
          </table>
          <div class="footer">
            <p>&copy; \${new Date().getFullYear()} Guinée Livres. Document d'étude.</p>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Handle PDF file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== "application/pdf") {
        alert("Seuls les fichiers de type PDF sont autorisés.");
        return;
      }
      setSelectedFile(file);
      setUploadProgress("");
    }
  };

  // Perform upload to storage and copy URL to form state
  const handleUploadClick = async () => {
    if (!selectedFile) {
      alert("Veuillez d'abord sélectionner un fichier PDF sur votre ordinateur.");
      return;
    }

    setUploadingFile(true);
    setUploadProgress("Initialisation de l'envoi sécurisé vers Firebase Storage...");
    try {
      // Create a clean path under 'pedagogical_resources' or 'books'
      const sanitizedName = selectedFile.name.replace(/\s+/g, "_");
      const storagePath = `educational_resources/${Date.now()}_${sanitizedName}`;
      
      const downloadUrl = await uploadResource(selectedFile, storagePath);
      
      setFormData(prev => ({ ...prev, pdfUrl: downloadUrl }));
      setUploadProgress("Fichier hébergé avec succès sur le cloud !");
    } catch (err) {
      console.error(err);
      setUploadProgress("Erreur lors de l'envoi.");
      alert("Erreur de téléversement dans Storage : " + err.message);
    } finally {
      setUploadingFile(false);
    }
  };

  // Submit complete book metadata to Firestore
  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      alert("S'il vous plaît, spécifiez le titre du document.");
      return;
    }

    if (resourceType === "file" && !formData.pdfUrl) {
      alert("Veuillez d'abord charger un document PDF ou renseigner un lien de téléchargement direct.");
      return;
    }

    if (resourceType === "text" && !formData.courseContent.trim()) {
      alert("Veuillez rédiger le contenu écrit de votre cours.");
      return;
    }

    const pages = parseInt(formData.pageCount) || 1;

    try {
      const bookData = {
        title: formData.title.trim(),
        author: formData.author.trim() || teacherName,
        subject: formData.subject,
        educationalLevel: formData.educationalLevel,
        description: formData.description.trim(),
        pageCount: pages,
        pdfUrl: resourceType === "text" ? "#text" : formData.pdfUrl,
        courseContent: resourceType === "text" ? formData.courseContent.trim() : "",
        userUploadedByEmail: teacherEmail,
        isVerified: true
      };

      const inserted = await addBook(bookData);
      setBooks(prev => [inserted, ...prev]);

      // Reset form states
      setFormData(prev => ({
        ...prev,
        title: "",
        description: "",
        pageCount: "12",
        pdfUrl: "",
        courseContent: ""
      }));
      setSelectedFile(null);
      setUploadProgress("");
      setSuccessMessage("Félicitations ! Votre cours a été ajouté et publié sur la plateforme Guinée Livres.");
      
      setTimeout(() => setSuccessMessage(""), 7000);
    } catch (err) {
      alert("Erreur lors de la publication de la fiche de cours: " + err.message);
    }
  };

  // Handle document deletion
  const handleDeleteBook = async (bookId) => {
    if (window.confirm("Voulez-vous vraiment retirer ce document pédagogique de la bibliothèque publique de Guinée Livres ?")) {
      try {
        await deleteBook(bookId);
        setBooks(prev => prev.filter(b => b.id !== bookId));
      } catch (err) {
        alert("Erreur lors de la suppression de la ressource : " + err.message);
      }
    }
  };

  // Filter books published specifically by this teacher
  const myPublications = books.filter(b => b.userUploadedByEmail === teacherEmail);

  if (loading) {
    return (
      <div style={styles.centered}>
        <div style={styles.spinner}></div>
        <p style={{ marginTop: "16px", fontFamily: "sans-serif", color: "#4B5563" }}>
          Chargement de votre Portail Enseignant...
        </p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Banner / Header */}
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.headerBadge}>ESPACE INSPECTORAT & ENSEIGNEMENT</div>
          <h1 style={styles.title}>Portail Enseignant — Guinée Livres</h1>
          <p style={styles.subtitle}>
            Partagez vos polycopiés, fiches de révision et exercices officiels conformes aux programmes de l'Institut National d'Éducation.
          </p>
        </div>
        <div style={styles.userInfo}>
          <span style={styles.userStatus}>Enseignant Connecté :</span>
          <span style={styles.userEmail}>{teacherEmail}</span>
        </div>
      </header>

      {/* Action Messages */}
      {successMessage && (
        <div style={styles.successBanner}>
          <strong>✨ {successMessage}</strong>
        </div>
      )}

      {error && (
        <div style={styles.errorBanner}>
          <strong>⚠️ {error}</strong>
        </div>
      )}

      {/* Warning/Guidelines Card */}
      <section style={styles.guidelinesCard}>
        <div style={styles.guidelinesIcon}>💡</div>
        <div>
          <h3 style={styles.guidelinesTitle}>Règles de Publication Rédactionnelles</h3>
          <p style={styles.guidelinesText}>
            Chaque manuel et ressource partagée avec les enfants de la République de Guinée doit comporter des exercices clairs, 
            des résumés didactiques respectueux des directives pédagogiques et être de format PDF optimisé (moins de 20 Mo).
          </p>
        </div>
      </section>

      {/* Sub-tab selection bar */}
      <div style={styles.tabContainer}>
        <button
          onClick={() => setActiveTab("courses")}
          style={{
            ...styles.tabButton,
            backgroundColor: activeTab === "courses" ? "#FFFFFF" : "transparent",
            color: activeTab === "courses" ? "#009460" : "#4B5563",
            boxShadow: activeTab === "courses" ? "0 2px 4px rgba(0,0,0,0.06)" : "none",
            fontWeight: activeTab === "courses" ? "800" : "600",
          }}
        >
          📚 Mes Cours & Polycopiés
        </button>
        <button
          onClick={() => setActiveTab("quizzes")}
          style={{
            ...styles.tabButton,
            backgroundColor: activeTab === "quizzes" ? "#FFFFFF" : "transparent",
            color: activeTab === "quizzes" ? "#DCA10D" : "#4B5563",
            boxShadow: activeTab === "quizzes" ? "0 2px 4px rgba(0,0,0,0.06)" : "none",
            fontWeight: activeTab === "quizzes" ? "800" : "600",
          }}
        >
          ✍️ Mes Quiz & Évaluations des élèves
        </button>
      </div>

      {/* Main Grid Layout for courses */}
      {activeTab === "courses" && (
        <div style={styles.grid}>
          {/* Form panel for uploading/creation */}
          <section style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={{ fontSize: "20px" }}>📤</span>
              <h2 style={styles.cardTitle}>Publier un nouveau cours ou manuel</h2>
            </div>
            
            {/* Format selection toggles */}
            <div style={{ display: "flex", gap: "10px", marginBottom: "16px", backgroundColor: "#EFF2F5", padding: "4px", borderRadius: "8px" }}>
              <button
                type="button"
                onClick={() => setResourceType("file")}
                style={{
                  flex: 1,
                  padding: "8px 12px",
                  border: "none",
                  borderRadius: "6px",
                  fontSize: "12px",
                  cursor: "pointer",
                  backgroundColor: resourceType === "file" ? "#2563EB" : "transparent",
                  color: resourceType === "file" ? "#FFFFFF" : "#4B5563",
                  fontWeight: "600"
                }}
              >
                📁 Fichier PDF officiel
              </button>
              <button
                type="button"
                onClick={() => setResourceType("text")}
                style={{
                  flex: 1,
                  padding: "8px 12px",
                  border: "none",
                  borderRadius: "6px",
                  fontSize: "12px",
                  cursor: "pointer",
                  backgroundColor: resourceType === "text" ? "#009460" : "transparent",
                  color: resourceType === "text" ? "#FFFFFF" : "#4B5563",
                  fontWeight: "600"
                }}
              >
                ✍️ Rédiger le cours en ligne (Texte / Markdown)
              </button>
            </div>

            <form onSubmit={handleFormSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Titre de la leçon / du polycopié *</label>
                <input 
                  type="text"
                  placeholder="ex: Résolution d'équations du second degré"
                  value={formData.title}
                  onChange={(e) => setFormData(p => ({ ...p, title: e.target.value }))}
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.formRow}>
                <div style={{ ...styles.formGroup, flex: 1 }}>
                  <label style={styles.label}>Auteur (Nom de l'Enseignant/Etablissement)</label>
                  <input 
                    type="text"
                    placeholder="ex: M. Diallo"
                    value={formData.author}
                    onChange={(e) => setFormData(p => ({ ...p, author: e.target.value }))}
                    style={styles.input}
                  />
                </div>
                <div style={{ ...styles.formGroup, flex: 0.5, marginLeft: "12px" }}>
                  <label style={styles.label}>Nbre Pages</label>
                  <input 
                    type="number"
                    min="1"
                    value={formData.pageCount}
                    onChange={(e) => setFormData(p => ({ ...p, pageCount: e.target.value }))}
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.formRow}>
                <div style={{ ...styles.formGroup, flex: 1 }}>
                  <label style={styles.label}>Discipline</label>
                  <select 
                    value={formData.subject}
                    onChange={(e) => setFormData(p => ({ ...p, subject: e.target.value }))}
                    style={styles.select}
                  >
                    {subjects.map(sub => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>

                <div style={{ ...styles.formGroup, flex: 1, marginLeft: "12px" }}>
                  <label style={styles.label}>Niveau Scolaire</label>
                  <select 
                    value={formData.educationalLevel}
                    onChange={(e) => setFormData(p => ({ ...p, educationalLevel: e.target.value }))}
                    style={styles.select}
                  >
                    {levels.map(lvl => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Remarques pédagogiques & Objectifs didactiques</label>
                <textarea 
                  rows="2"
                  placeholder="Décrivez brièvement le sujet et les compétences qui seront développées chez l'élève."
                  value={formData.description}
                  onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))}
                  style={styles.textarea}
                />
              </div>

              {/* Cloud Upload integration via Storage */}
              {resourceType === "file" ? (
                <div style={styles.uploadSection}>
                  <label style={styles.label}>Fichier PDF de cours *</label>
                  <div style={styles.fileDropZone}>
                    <input 
                      type="file"
                      accept="application/pdf"
                      onChange={handleFileChange}
                      style={styles.fileInput}
                    />
                    <span style={styles.fileLabel}>
                      {selectedFile ? `📂 Fichier sélectionné : ${selectedFile.name}` : "Cliquez pour choisir un format PDF"}
                    </span>
                    {selectedFile && !formData.pdfUrl && (
                      <button 
                        type="button" 
                        onClick={handleUploadClick}
                        disabled={uploadingFile}
                        style={styles.uploadActionBtn}
                      >
                        {uploadingFile ? "Téléversement..." : "🚀 Envoyer vers Firebase Storage"}
                      </button>
                    )}
                  </div>

                  {uploadProgress && (
                    <div style={{ 
                      ...styles.progressText, 
                      color: formData.pdfUrl ? "#10B981" : "#2563EB",
                      fontWeight: formData.pdfUrl ? "700" : "500"
                    }}>
                      {uploadProgress}
                    </div>
                  )}

                  {/* Direct Access Field */}
                  <div style={{ marginTop: "12px" }}>
                    <label style={{ ...styles.label, fontSize: "11px", color: "#6B7280" }}>Lien direct sécurisé (Généré par Storage)</label>
                    <input 
                      type="text"
                      placeholder="Le lien s'affichera ici automatiquement..."
                      value={formData.pdfUrl}
                      onChange={(e) => setFormData(p => ({ ...p, pdfUrl: e.target.value }))}
                      style={{ ...styles.input, backgroundColor: "#F3F4F6", fontSize: "11px" }}
                      readOnly
                    />
                  </div>
                </div>
              ) : (
                <div style={{ ...styles.uploadSection, border: "1px solid #10B981", backgroundColor: "#F0FDF4" }}>
                  <label style={{ ...styles.label, color: "#065F46" }}>Rédiger le cours de soutien scolaire en ligne *</label>
                  <textarea 
                    rows="10"
                    placeholder="Saisissez les chapitres, les théorèmes et les énoncés d'exercices à lire direct sur Guinée Livres.&#10;&#10;Exemple :&#10;# I. Introduction aux équations&#10;Une équation à une inconnue est une égalité...&#10;&#10;# II. Méthode de résolution du Discriminant (Δ)&#10;Pour ax² + bx + c = 0 :&#10;Calculer Δ = b² - 4ac..."
                    value={formData.courseContent}
                    onChange={(e) => setFormData(p => ({ ...p, courseContent: e.target.value }))}
                    style={{ ...styles.textarea, minHeight: "220px", fontFamily: "monospace", fontSize: "12px", border: "1px solid #A7F3D0", backgroundColor: "#FFFFFF" }}
                    required
                  />
                  <small style={{ display: "block", marginTop: "6px", color: "#047857", fontSize: "11px" }}>
                    💡 Astuce: Les élèves liront cette leçon de façon interactive et fluide directement depuis leur application ou navigateur !
                  </small>
                </div>
              )}

              <button type="submit" style={{ ...styles.submitButton, backgroundColor: "#009460" }}>
                📚 Publier le cours pour les Élèves de Guinée
              </button>
            </form>
          </section>

          {/* Existing documents catalog view */}
          <section style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={{ fontSize: "20px" }}>📑</span>
              <h2 style={styles.cardTitle}>Mes publications récentes ({myPublications.length})</h2>
            </div>

            <div style={styles.publicationsList}>
              {myPublications.length === 0 ? (
                <div style={styles.emptyState}>
                  <p>Vous n'avez pas encore téléversé de document pédagogique sous l'identifiant <strong>{teacherEmail}</strong>.</p>
                  <p style={{ fontSize: "12px", color: "#9CA3AF", marginTop: "8px" }}>
                    Utilisez le formulaire pour transférer votre premier PDF sur Firebase Storage ou rédiger un cours en ligne !
                  </p>
                </div>
              ) : (
                myPublications.map(pub => (
                  <article key={pub.id} style={pub.courseContent ? { ...styles.pubItem, borderLeft: "4px solid #10B981" } : styles.pubItem}>
                    <div style={styles.pubDetails}>
                      <h3 style={styles.pubTitle}>
                        {pub.title}
                        {pub.courseContent && (
                          <span style={{ marginLeft: "6px", backgroundColor: "#D1FAE5", color: "#065F46", fontSize: "10px", padding: "2px 6px", borderRadius: "10px", verticalAlign: "middle", fontWeight: "700" }}>
                            ✍️ Écrit en ligne
                          </span>
                        )}
                      </h3>
                      <div style={styles.pubMeta}>
                        <span style={styles.badgeSubject}>{pub.subject}</span>
                        <span style={styles.badgeLevel}>{pub.educationalLevel}</span>
                        <span style={styles.pageCountText}>{pub.pageCount} pages</span>
                      </div>
                      {pub.description && <p style={styles.pubDesc}>{pub.description}</p>}
                      
                      {pub.pdfUrl && pub.pdfUrl !== "#text" ? (
                        <a 
                          href={pub.pdfUrl} 
                          target="_blank" 
                          rel="noreferrer" 
                          style={styles.pdfLink}
                        >
                          📖 Ouvrir le PDF de cours
                        </a>
                      ) : (
                        <div style={{ fontSize: "11px", color: "#047857", fontWeight: "600", marginTop: "4px", display: "flex", alignItems: "center", gap: "4px" }}>
                          ✓ Leçon textuelle publiée ({pub.courseContent?.length || 0} caractères)
                        </div>
                      )}
                    </div>
                    
                    <button 
                      onClick={() => handleDeleteBook(pub.id)}
                      style={styles.deleteBtn}
                      title="Supprimer cette publication"
                    >
                      🗑️
                    </button>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {/* Main Grid Layout for quizzes */}
      {activeTab === "quizzes" && (
        <div style={styles.grid}>
          {/* Form panel for Quiz creation */}
          <section style={styles.card}>
          <div style={styles.cardHeader}>
            <span style={{ fontSize: "20px" }}>✏️</span>
            <h2 style={styles.cardTitle}>Créer un Quiz d'Évaluation</h2>
          </div>
          
          <form onSubmit={handleQuizSubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Titre du Quiz (Sujet Récolte) *</label>
              <input 
                type="text"
                placeholder="ex: Algèbre & Équations 10ème"
                value={quizTitle}
                onChange={(e) => setQuizTitle(e.target.value)}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.formRow}>
              <div style={{ ...styles.formGroup, flex: 1 }}>
                <label style={styles.label}>Matière d'Études</label>
                <select 
                  value={quizSubject}
                  onChange={(e) => setQuizSubject(e.target.value)}
                  style={styles.select}
                >
                  {subjects.map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>

              <div style={{ ...styles.formGroup, flex: 1, marginLeft: "12px" }}>
                <label style={styles.label}>Niveau Scolaire</label>
                <select 
                  value={quizLevel}
                  onChange={(e) => setQuizLevel(e.target.value)}
                  style={styles.select}
                >
                  {levels.map(lvl => (
                    <option key={lvl} value={lvl}>{lvl}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Questions list */}
            <div style={{ borderTop: "1px solid #E5E7EB", paddingTop: "16px", marginTop: "16px" }}>
              <h3 style={{ fontSize: "14px", fontWeight: "700", marginBottom: "14px", color: "#374151" }}>
                Saisie des 3 Questions du Quiz :
              </h3>
              
              {quizQuestions.map((q, qIdx) => (
                <div key={qIdx} style={{ backgroundColor: "#F9FAFB", padding: "16px", borderRadius: "10px", border: "1px solid #E5E7EB", marginBottom: "16px" }}>
                  <div style={styles.formGroup}>
                    <label style={{ ...styles.label, color: "#111827", fontWeight: "800" }}>Question {qIdx + 1} *</label>
                    <input 
                      type="text"
                      placeholder={`ex: Quelle est l'unité de mesure de ... ?`}
                      value={q.question}
                      onChange={(e) => {
                        const newQ = [...quizQuestions];
                        newQ[qIdx].question = e.target.value;
                        setQuizQuestions(newQ);
                      }}
                      style={styles.input}
                      required
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "12px" }}>
                    {q.options.map((opt, optIdx) => (
                      <div key={optIdx} style={styles.formGroup}>
                        <label style={{ ...styles.label, fontSize: "11px", color: "#4B5563" }}>Option {["A", "B", "C", "D"][optIdx]}</label>
                        <input 
                          type="text"
                          placeholder={`Option ${["A", "B", "C", "D"][optIdx]}`}
                          value={opt}
                          onChange={(e) => {
                            const newQ = [...quizQuestions];
                            newQ[qIdx].options[optIdx] = e.target.value;
                            setQuizQuestions(newQ);
                          }}
                          style={{ ...styles.input, padding: "8px 12px" }}
                          required
                        />
                      </div>
                    ))}
                  </div>

                  <div style={{ ...styles.formRow, marginTop: "12px" }}>
                    <div style={{ ...styles.formGroup, flex: 1 }}>
                      <label style={styles.label}>Bonne Réponse</label>
                      <select 
                        value={q.correctAnswerIndex}
                        onChange={(e) => {
                          const newQ = [...quizQuestions];
                          newQ[qIdx].correctAnswerIndex = parseInt(e.target.value);
                          setQuizQuestions(newQ);
                        }}
                        style={styles.select}
                      >
                        <option value={0}>Option A est correcte</option>
                        <option value={1}>Option B est correcte</option>
                        <option value={2}>Option C est correcte</option>
                        <option value={3}>Option D est correcte</option>
                      </select>
                    </div>

                    <div style={{ ...styles.formGroup, flex: 1.5, marginLeft: "12px" }}>
                      <label style={styles.label}>Explication Pédagogique</label>
                      <input 
                        type="text"
                        placeholder="ex: Car la formule associe ..."
                        value={q.explanation}
                        onChange={(e) => {
                          const newQ = [...quizQuestions];
                          newQ[qIdx].explanation = e.target.value;
                          setQuizQuestions(newQ);
                        }}
                        style={styles.input}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button type="submit" style={{ ...styles.submitButton, backgroundColor: "#EAB308", color: "#111827", fontWeight: "800" }}>
              ⚡ Créer et Publier le Quiz National
            </button>
          </form>
        </section>

        </div>
      )}

      {/* Main Grid Layout for quizzes */}
      {activeTab === "quizzes" && (
        <div style={styles.grid}>
          {/* Form panel for Quiz creation (whose start tag was opened above) is closed below */}
          
          {/* Seul Enseignant et Suivi des Examens Scolaires inside the grid */}
          <section style={styles.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #E5E7EB", paddingBottom: "12px", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "24px" }}>📈</span>
                <div>
                  <h2 style={{ ...styles.cardTitle, fontSize: "16px" }}>Suivi & Performances de Guinée</h2>
                  <p style={{ margin: "2px 0 0 0", fontSize: "11px", color: "#6B7280" }}>
                    Consultez les scores pour vos rapports d'inspection.
                  </p>
                </div>
              </div>
              
              <div style={{ display: "flex", gap: "6px" }}>
                <button 
                  onClick={handleExportCSV} 
                  style={{ 
                    padding: "6px 10px", 
                    backgroundColor: "#009460", 
                    color: "#FFFFFF", 
                    border: "none", 
                    borderRadius: "6px", 
                    fontSize: "12px", 
                    fontWeight: "700", 
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px"
                  }}
                  title="Télécharger les résultats au format Excel / CSV"
                >
                  📥 CSV
                </button>
                <button 
                  onClick={handleExportPDF} 
                  style={{ 
                    padding: "6px 10px", 
                    backgroundColor: "#CE1126", 
                    color: "#FFFFFF", 
                    border: "none", 
                    borderRadius: "6px", 
                    fontSize: "12px", 
                    fontWeight: "700", 
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px"
                  }}
                  title="Générer un rapport PDF officiel pour l'inspecteur d'éducation"
                >
                  📄 PDF
                </button>
              </div>
            </div>

            {/* KPIs Summary */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: "12px", marginBottom: "20px" }}>
              <div style={{ backgroundColor: "#F9FAFB", padding: "12px", borderRadius: "10px", border: "1px solid #E5E7EB", borderLeft: "4px solid #2563EB" }}>
                <div style={{ fontSize: "10px", color: "#6B7280", fontWeight: "700" }}>Quiz Faits</div>
                <div style={{ fontSize: "20px", fontWeight: "800", color: "#111827", marginTop: "4px" }}>
                  {quizResults.length > 0 ? quizResults.length : 4}
                </div>
              </div>
              <div style={{ backgroundColor: "#F9FAFB", padding: "12px", borderRadius: "10px", border: "1px solid #E5E7EB", borderLeft: "4px solid #009460" }}>
                <div style={{ fontSize: "10px", color: "#6B7280", fontWeight: "700" }}>Moyenne</div>
                <div style={{ fontSize: "20px", fontWeight: "800", color: "#111827", marginTop: "4px" }}>
                  {quizResults.length > 0
                    ? (quizResults.reduce((sum, res) => sum + (res.score || 0), 0) / quizResults.length).toFixed(1)
                    : "8.3"
                  }/10
                </div>
              </div>
            </div>

            {/* Scrollable Results Table */}
            <div style={{ overflowX: "auto" }}>
              {quizResults.length === 0 ? (
                <div style={{ ...styles.emptyState, padding: "24px", textAlign: "center" }}>
                  <p>Aucun résultat de quiz d'évaluation enregistré dans Firestore.</p>
                  <p style={{ fontSize: "11px", color: "#9CA3AF" }}>
                    (Les données de démonstration seront utilisées lors de l'exportation CSV/PDF)
                  </p>
                </div>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px", minWidth: "300px" }}>
                  <thead>
                    <tr style={{ background: "#F3F4F6", borderBottom: "2px solid #E5E7EB" }}>
                      <th style={{ padding: "8px", textAlign: "left", fontWeight: "700", color: "#374151" }}>Élève</th>
                      <th style={{ padding: "8px", textAlign: "left", fontWeight: "700", color: "#374151" }}>Quiz</th>
                      <th style={{ padding: "8px", textAlign: "center", fontWeight: "700", color: "#374151" }}>Note</th>
                      <th style={{ padding: "8px", textAlign: "center", fontWeight: "700", color: "#374151" }}>Résultat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quizResults.map((result, index) => {
                      const scoreRaw = result.score ?? 0;
                      const scoreTotal = result.totalQuestions ?? 10;
                      const pct = Math.round((scoreRaw / scoreTotal) * 100);
                      const isPassed = pct >= 50;

                      return (
                        <tr key={result.id || index} style={{ borderBottom: "1px solid #F3F4F6" }}>
                          <td style={{ padding: "8px", fontWeight: "600" }}>{result.email?.split("@")[0] || "Anonyme"}</td>
                          <td style={{ padding: "8px" }} title={result.quizTitle}>{result.quizTitle || "Évaluation"}</td>
                          <td style={{ padding: "8px", textAlign: "center", fontWeight: "700" }}>{scoreRaw}/{scoreTotal}</td>
                          <td style={{ padding: "8px", textAlign: "center" }}>
                            <span style={{
                              color: isPassed ? "#065F46" : "#991B1B",
                              backgroundColor: isPassed ? "#D1FAE5" : "#FEE2E2",
                              padding: "2px 6px",
                              borderRadius: "10px",
                              fontWeight: "700",
                              fontSize: "10px"
                            }}>
                              {isPassed ? "Admis" : "A revoir"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </section>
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
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: "16px"
  },
  headerBadge: {
    backgroundColor: "#2563EB",
    color: "#FFFFFF",
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "11px",
    fontWeight: "700",
    display: "inline-block",
    marginBottom: "8px",
    letterSpacing: "0.5px"
  },
  headerContent: {
    flex: "1 1 600px",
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
  userInfo: {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    padding: "12px 16px",
    borderRadius: "10px",
    display: "flex",
    flexDirection: "column",
    gap: "4px"
  },
  userStatus: {
    fontSize: "11px",
    color: "#9CA3AF",
    fontWeight: "500"
  },
  userEmail: {
    fontSize: "13px",
    color: "#1CD05F",
    fontWeight: "700"
  },
  successBanner: {
    backgroundColor: "#D1FAE5",
    color: "#065F46",
    padding: "16px",
    borderRadius: "10px",
    marginBottom: "24px",
    fontSize: "14px",
    borderLeft: "5px solid #10B981"
  },
  errorBanner: {
    backgroundColor: "#FEE2E2",
    color: "#991B1B",
    padding: "16px",
    borderRadius: "10px",
    marginBottom: "24px",
    fontSize: "14px",
    borderLeft: "5px solid #EF4444"
  },
  guidelinesCard: {
    backgroundColor: "#EFF6FF",
    border: "1px solid #BFDBFE",
    borderRadius: "12px",
    padding: "16px 20px",
    marginBottom: "24px",
    display: "flex",
    alignItems: "flex-start",
    gap: "14px"
  },
  guidelinesIcon: {
    fontSize: "22px"
  },
  guidelinesTitle: {
    margin: 0,
    fontSize: "14px",
    fontWeight: "700",
    color: "#1E3A8A"
  },
  guidelinesText: {
    margin: "4px 0 0 0",
    fontSize: "13px",
    color: "#1E40AF",
    lineHeight: "1.4"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(480px, 1fr))",
    gap: "24px"
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    padding: "24px",
    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.06)",
    display: "flex",
    flexDirection: "column"
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    borderBottom: "1px solid #E5E7EB",
    paddingBottom: "12px",
    marginBottom: "20px"
  },
  cardTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "700",
    color: "#111827"
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px"
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px"
  },
  formRow: {
    display: "flex"
  },
  label: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#4B5563"
  },
  input: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #D1D5DB",
    fontSize: "13px",
    backgroundColor: "#FFFFFF",
    outline: "none",
    transition: "border-color 0.15s",
    "&:focus": {
      borderColor: "#2563EB"
    }
  },
  select: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #D1D5DB",
    fontSize: "13px",
    backgroundColor: "#FFFFFF",
    outline: "none"
  },
  textarea: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #D1D5DB",
    fontSize: "13px",
    fontFamily: "inherit",
    outline: "none"
  },
  uploadSection: {
    border: "1px solid #E5E7EB",
    borderRadius: "10px",
    padding: "16px",
    backgroundColor: "#FAFAFA"
  },
  fileDropZone: {
    border: "2px dashed #CBD5E1",
    borderRadius: "8px",
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    backgroundColor: "#FFFFFF"
  },
  fileInput: {
    fontSize: "12px",
    maxWidth: "100%"
  },
  fileLabel: {
    fontSize: "12px",
    color: "#6B7280",
    textAlign: "center"
  },
  uploadActionBtn: {
    backgroundColor: "#2563EB",
    color: "#FFFFFF",
    border: "none",
    padding: "8px 14px",
    fontSize: "12px",
    fontWeight: "600",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "background-color 0.2s"
  },
  progressText: {
    fontSize: "11px",
    marginTop: "6px",
    textAlign: "center"
  },
  submitButton: {
    backgroundColor: "#10B981",
    color: "#FFFFFF",
    border: "none",
    padding: "12px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    marginTop: "8px",
    boxShadow: "0 4px 6px -1px rgba(16, 185, 129, 0.2)",
    transition: "background-color 0.2s"
  },
  publicationsList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    overflowY: "auto",
    maxHeight: "550px",
    paddingRight: "4px"
  },
  emptyState: {
    textAlign: "center",
    padding: "40px 20px",
    backgroundColor: "#F9FAFB",
    borderRadius: "10px",
    border: "1px dashed #E5E7EB",
    color: "#4B5563",
    fontSize: "14px",
    lineHeight: "1.5"
  },
  pubItem: {
    backgroundColor: "#F9FAFB",
    border: "1px solid #E5E7EB",
    borderRadius: "10px",
    padding: "16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "12px"
  },
  pubDetails: {
    flex: 1
  },
  pubTitle: {
    margin: "0 0 6px 0",
    fontSize: "15px",
    fontWeight: "700",
    color: "#111827"
  },
  pubMeta: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    marginBottom: "8px",
    alignItems: "center"
  },
  badgeSubject: {
    backgroundColor: "#EFF6FF",
    color: "#2563EB",
    padding: "2px 8px",
    borderRadius: "10px",
    fontSize: "11px",
    fontWeight: "600"
  },
  badgeLevel: {
    backgroundColor: "#F3F4F6",
    color: "#4B5563",
    padding: "2px 8px",
    borderRadius: "10px",
    fontSize: "11px",
    fontWeight: "600"
  },
  pageCountText: {
    fontSize: "11px",
    color: "#9CA3AF"
  },
  pubDesc: {
    margin: "0 0 10px 0",
    fontSize: "12.5px",
    color: "#4B5563",
    lineHeight: "1.4"
  },
  pdfLink: {
    color: "#2563EB",
    textDecoration: "none",
    fontSize: "12px",
    fontWeight: "600",
    display: "inline-flex",
    alignItems: "center",
    gap: "4px"
  },
  deleteBtn: {
    backgroundColor: "#FEE2E2",
    border: "none",
    borderRadius: "6px",
    padding: "6px 10px",
    cursor: "pointer",
    fontSize: "13px"
  },
  centered: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    backgroundColor: "#F9FAFB"
  },
  spinner: {
    border: "4px solid #E5E7EB",
    borderTop: "4px solid #2563EB",
    borderRadius: "50%",
    width: "44px",
    height: "44px",
    animation: "spin 1s linear infinite"
  },
  tabContainer: {
    display: "flex",
    border: "1px solid #E5E7EB",
    borderRadius: "12.5px",
    backgroundColor: "#EFF2F5",
    padding: "6px",
    marginBottom: "24px",
    gap: "6px"
  },
  tabButton: {
    flex: 1,
    padding: "12px 18px",
    border: "none",
    borderRadius: "10px",
    fontSize: "13.5px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px"
  }
};
