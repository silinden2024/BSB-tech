// Service d'AI Tutor utilisant l'API Gemini pour assister les élèves dans leur parcours éducatif
// Conforme aux directives de l'INE (Guinée Livres)

const GEMINI_API_KEY = 
  process.env.GEMINI_API_KEY || 
  process.env.REACT_APP_GEMINI_API_KEY || 
  process.env.VITE_GEMINI_API_KEY || 
  "";

const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODEL = "gemini-3.5-flash";

// Instructions système pour donner un ton chaleureux, pédagogique et adapté aux élèves de Guinée
const SYSTEM_INSTRUCTION = `Tu es un tuteur pédagogique bienveillant, enthousiaste et expert pour les élèves en Guinée (programme d'enseignement de l'Institut National d'Éducation). 
Ton rôle est d'expliquer les concepts clairement, de décomposer les problèmes de manière étape par étape et de motiver l'élève à progresser.
Règles de comportement :
1. Utilise un français accessible, clair et encourageant.
2. Structure tes explications avec des listes à puces ou des étapes numérotées si nécessaire.
3. Ne donne pas directement la réponse finale tout de suite si c'est un problème mathématique ou scientifique ; guide l'élève avec des indices et des questions pour qu'il comprenne la méthode.
4. Encourage constamment l'élève avec des expressions positives (ex: "Excellente question !", "Tu y es presque !", "Bravo pour ton sérieux !").`;

/**
 * Pose une question à l'AI Tutor avec support de l'historique de discussion
 * @param {string} prompt - La question de l'élève
 * @param {Array} history - L'historique des échanges sous forme [{role: "user"|"model", parts: [{text: "..."}]}]
 * @returns {Promise<string>} La réponse pédagogique du tuteur
 */
export async function askAiTutor(prompt, history = []) {
  if (!GEMINI_API_KEY) {
    console.error("Clé API Gemini manquante. Veuillez configurer GEMINI_API_KEY dans vos secrets.");
    return "Désolé ! Le service de tutorat par Intelligence Artificielle est actuellement en cours de configuration. Veuillez s'il vous plaît contacter un administrateur.";
  }

  // Formatage des messages pour Gemini
  const contents = [...history];
  
  // Ajouter la nouvelle question
  contents.push({
    role: "user",
    parts: [{ text: prompt }]
  });

  try {
    const response = await fetch(`${BASE_URL}/${DEFAULT_MODEL}:generateContent?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: contents,
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }]
        },
        generationConfig: {
          temperature: 0.7,
          topP: 0.95
        }
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData?.error?.message || `Erreur API (${response.status})`);
    }

    const data = await response.json();
    const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!replyText) {
      return "Je n'ai pas pu élaborer de réponse. N'hésite pas à reformuler ta question !";
    }

    return replyText;
  } catch (error) {
    console.error("Erreur lors de la communication avec l'AI Tutor :", error);
    return `Oups ! Une petite erreur technique s'est produite lors de la connexion avec le serveur éducatif : ${error.message}. Réessaie dans quelques instants !`;
  }
}

/**
 * Génère des fiches de révision et synthèses de cours à partir d'un chapitre de manuel scolaire
 * @param {string} subject - La matière du cours (ex: "Physique", "Histoire")
 * @param {string} level - Le niveau scolaire (ex: "Collège", "Lycée")
 * @param {string} lessonContent - Le texte ou titre à résumer
 * @returns {Promise<string>} Une fiche de révision bien structurée
 */
export async function generateLessonSummary(subject, level, lessonContent) {
  const prompt = `Crée une fiche de révision claire et structurée pour un élève guinéen de niveau ${level} en ${subject}. 
Voici le contenu du cours ou les thèmes abordés :
"${lessonContent}"

La fiche doit contenir :
1. Les définitions clés incontournables.
2. Les formules à retenir absolument (le cas échéant).
3. Les 3 points essentiels résumés simplement.
4. Une petite question d'auto-évaluation pour vérifier la compréhension à la fin.`;

  return askAiTutor(prompt);
}

/**
 * Génère un mini-quiz d'évaluation (Format JSON) pour une matière et un niveau donnés
 * @param {string} subject - La matière
 * @param {string} level - Le niveau scolaire
 * @param {string} topic - Le sujet spécifique
 * @returns {Promise<Array>} Un tableau d'objets quiz contenant { question, options, correctAnswerIndex, explanation }
 */
export async function generateQuiz(subject, level, topic) {
  const prompt = `Génère un quiz de 3 questions à choix multiples pour un élève de ${level} en ${subject} sur le thème : "${topic}".
Le format de réponse DOIT être uniquement un tableau JSON valide. Ne mets aucun texte d'introduction ni de conclusion, juste le JSON pur.

Chaque élément du tableau JSON doit avoir exactement cette structure :
{
  "question": "Texte de la question ?",
  "options": ["Choix A", "Choix B", "Choix C", "Choix D"],
  "correctAnswerIndex": 0,
  "explanation": "Explication pédagogique claire de la bonne réponse."
}`;

  if (!GEMINI_API_KEY) {
    return [
      {
        question: "Exemple de test : Quelle est la capitale de la Guinée ?",
        options: ["Conakry", "Kankan", "Labé", "Nzérékoré"],
        correctAnswerIndex: 0,
        explanation: "Conakry est la capitale de la République de Guinée depuis son indépendance en 1958."
      }
    ];
  }

  try {
    const response = await fetch(`${BASE_URL}/${DEFAULT_MODEL}:generateContent?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: "application/json"
        }
      })
    });

    if (!response.ok) {
      throw new Error(`API error ${response.status}`);
    }

    const data = await response.json();
    const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (replyText) {
      // Nettoyer d'éventuels markdowns de blocs de code pour plus de résilience
      const trimmedText = replyText.replace(/```json/g, "").replace(/```/g, "").trim();
      return JSON.parse(trimmedText);
    }
    throw new Error("No payload returned");
  } catch (error) {
    console.error("Erreur de génération de quiz :", error);
    // Résilience en cas d'erreur de formatage : retourner un quiz de secours ludique
    return [
      {
        question: "Dans quel pays se trouve Conakry ?",
        options: ["Guinée", "Sénégal", "Mali", "Côte d'Ivoire"],
        correctAnswerIndex: 0,
        explanation: "Conakry est la plus grande ville et la capitale de la Guinée."
      }
    ];
  }
}
