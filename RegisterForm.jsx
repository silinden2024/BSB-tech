import React, { useState } from "react";
import { registerWithEmail, db } from "./firebase.js";
import { doc, setDoc } from "firebase/firestore";
import { updateProfile } from "firebase/auth";

/**
 * RegisterForm - Formulaire d'inscription pour Guinée Livres
 * @param {Object} props
 * @param {Function} props.onSuccess - Callback appelé lors de l'enregistrement réussi
 * @param {Function} props.onToggleForm - Callback pour basculer vers le formulaire de connexion
 */
export default function RegisterForm({ onSuccess, onToggleForm }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("Élève"); // "Élève" ou "Enseignant"
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successInfo, setSuccessInfo] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Basic Validations
    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Veuillez remplir tous les champs obligatoires du formulaire.");
      return;
    }

    if (password.length < 6) {
      setError("Le mot de passe doit contenir au minimum 6 caractères.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Les mots de passe saisis ne correspondent pas.");
      return;
    }

    setLoading(true);

    try {
      // 1. Create User in Firebase Auth
      const userCredential = await registerWithEmail(email, password);
      const user = userCredential.user;

      // 2. Set Firebase Auth Display Name
      await updateProfile(user, {
        displayName: fullName.trim()
      });

      // 3. Store metadata into Firestore user document
      try {
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          displayName: fullName.trim(),
          email: email.trim().toLowerCase(),
          role: role,
          createdAt: new Date().toISOString(),
          schoolLocation: "Guinée" // custom field
        });
      } catch (firestoreErr) {
        console.warn("L'inscription Auth a réussi, mais l'enregistrement de l'utilisateur sur Firestore a échoué:", firestoreErr);
        // Continue anyway since Auth is active
      }

      setSuccessInfo("Votre compte a été configuré avec succès ! Bienvenue.");
      
      if (onSuccess) {
        // Yield complete credential to parent context
        setTimeout(() => onSuccess(user), 1500);
      }
    } catch (err) {
      console.error("Erreur d'inscription:", err);
      switch (err.code) {
        case "auth/email-already-in-use":
          setError("Cette adresse e-mail est déjà associée à un compte existant.");
          break;
        case "auth/invalid-email":
          setError("Le format de l'e-mail saisi n'est pas authentique.");
          break;
        case "auth/weak-password":
          setError("Mot de passe trop faible. Consignes : 6 caractères ou plus.");
          break;
        default:
          setError("Désolé, une erreur s'est produite lors de l'enregistrement : " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.cardContainer}>
      {/* Guinean Pride Vertical Color bar header */}
      <div style={styles.colorBarContainer}>
        <div style={{ ...styles.colorBand, backgroundColor: "#009460" }} title="Vert - L'espoir et la végétation" />
        <div style={{ ...styles.colorBand, backgroundColor: "#FCD116" }} title="Jaune - Le travail et l'unité" />
        <div style={{ ...styles.colorBand, backgroundColor: "#CE1126" }} title="Rouge - Le courage populaire" />
      </div>

      <div style={styles.cardContent}>
        {/* Brand header */}
        <div style={styles.header}>
          <div style={styles.logoCircle}>🇬🇳</div>
          <h2 style={styles.title}>Rejoindre l'Étude</h2>
          <p style={styles.subtitle}>Créez gratuitement votre accès aux guides scolaires officiels</p>
        </div>

        {/* Action Feedbacks */}
        {error && (
          <div style={styles.errorBox}>
            <span style={{ marginRight: "6px" }}>⚠️</span> {error}
          </div>
        )}

        {successInfo && (
          <div style={styles.successBox}>
            <span style={{ marginRight: "6px" }}>✨</span> {successInfo}
          </div>
        )}

        {/* Sign up form inputs */}
        <form onSubmit={handleSubmit} style={styles.form}>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Nom complet (Étudiant ou Enseignant) *</label>
            <div style={styles.inputWrapper}>
              <span style={styles.inputIcon}>👤</span>
              <input 
                type="text" 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ex : Lansana Condé"
                style={styles.inputField}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Adresse e-mail scolaire ou privée *</label>
            <div style={styles.inputWrapper}>
              <span style={styles.inputIcon}>✉️</span>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="lansana@ecole.gn"
                style={styles.inputField}
                required
                disabled={loading}
              />
            </div>
          </div>

          {/* Role selection for user custom role mapping */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Votre statut sur Guinée Livres</label>
            <div style={styles.selectWrapper}>
              <span style={styles.inputIcon}>🎓</span>
              <select 
                value={role}
                onChange={(e) => setRole(e.target.value)}
                style={styles.selectField}
                disabled={loading}
              >
                <option value="Élève">Élève / Apprenant</option>
                <option value="Enseignant">Enseignant / Professeur de Lycée-Collège</option>
              </select>
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Définir un mot de passe *</label>
            <div style={styles.inputWrapper}>
              <span style={styles.inputIcon}>🔐</span>
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="6 caractères minimum"
                style={styles.inputField}
                required
                disabled={loading}
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                style={styles.togglePasswordBtn}
                title={showPassword ? "Masquer" : "Afficher"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Confirmez le mot de passe *</label>
            <div style={styles.inputWrapper}>
              <span style={styles.inputIcon}>✔️</span>
              <input 
                type={showPassword ? "text" : "password"} 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ressaisissez le mot de passe"
                style={styles.inputField}
                required
                disabled={loading}
              />
            </div>
          </div>

          {/* Terms Guideline */}
          <p style={styles.terms}>
            En créant votre compte, vous acceptez l'éthique de partage d'idées respectueuse du système scolaire guinéen.
          </p>

          <button 
            type="submit" 
            style={{ 
              ...styles.submitBtn,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1
            }}
            disabled={loading}
          >
            {loading ? "Création du compte en cours..." : "S'enregistrer sur la plateforme"}
          </button>
        </form>

        {/* Switch screen */}
        <div style={styles.switchBox}>
          <span style={styles.switchText}>Vous disposez déjà d'un identifiant ?</span>
          <button 
            onClick={onToggleForm} 
            style={styles.switchBtn}
            disabled={loading}
          >
            Se connecter directement
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  cardContainer: {
    maxWidth: "420px",
    width: "100%",
    margin: "40px auto",
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05)",
    overflow: "hidden",
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    border: "1px solid #E5E7EB"
  },
  colorBarContainer: {
    display: "flex",
    height: "6px",
    width: "100%"
  },
  colorBand: {
    flex: 1,
    height: "100%"
  },
  cardContent: {
    padding: "32px 24px"
  },
  header: {
    textAlign: "center",
    marginBottom: "24px"
  },
  logoCircle: {
    fontSize: "36px",
    marginBottom: "12px",
    display: "inline-block"
  },
  title: {
    margin: "0 0 4px 0",
    fontSize: "24px",
    fontWeight: "800",
    color: "#111827",
    letterSpacing: "-0.5px"
  },
  subtitle: {
    margin: 0,
    fontSize: "13px",
    color: "#6B7280",
    fontWeight: "500"
  },
  errorBox: {
    backgroundColor: "#FEE2E2",
    color: "#991B1B",
    padding: "12px",
    borderRadius: "8px",
    fontSize: "13px",
    marginBottom: "20px",
    borderLeft: "4px solid #CE1126",
    lineHeight: "1.4"
  },
  successBox: {
    backgroundColor: "#D1FAE5",
    color: "#065F46",
    padding: "12px",
    borderRadius: "8px",
    fontSize: "13px",
    marginBottom: "20px",
    borderLeft: "4px solid #009460",
    lineHeight: "1.4"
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
  label: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#374151"
  },
  inputWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center"
  },
  selectWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center"
  },
  inputIcon: {
    position: "absolute",
    left: "12px",
    fontSize: "14px",
    color: "#9CA3AF"
  },
  inputField: {
    width: "100%",
    padding: "10px 12px 10px 36px",
    borderRadius: "8px",
    border: "1px solid #D1D5DB",
    fontSize: "14px",
    outline: "none",
    transition: "border-color 0.15s",
    "&:focus": {
      borderColor: "#009460"
    }
  },
  selectField: {
    width: "100%",
    padding: "10px 12px 10px 36px",
    borderRadius: "8px",
    border: "1px solid #D1D5DB",
    fontSize: "14px",
    backgroundColor: "#FFFFFF",
    outline: "none",
    cursor: "pointer"
  },
  togglePasswordBtn: {
    position: "absolute",
    right: "10px",
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "14px",
    padding: "4px"
  },
  terms: {
    fontSize: "11px",
    color: "#6B7280",
    lineHeight: "1.4",
    margin: "4px 0"
  },
  submitBtn: {
    backgroundColor: "#CE1126", // Red of the flag
    color: "#FFFFFF",
    border: "none",
    padding: "12px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "700",
    marginTop: "8px",
    boxShadow: "0 4px 6px -1px rgba(206, 17, 38, 0.2)",
    transition: "background-color 0.2s, transform 0.1s",
    "&:hover": {
      backgroundColor: "#B00E1F"
    },
    "&:active": {
      transform: "scale(0.98)"
    }
  },
  switchBox: {
    marginTop: "24px",
    paddingTop: "20px",
    borderTop: "1px solid #F3F4F6",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    gap: "6px"
  },
  switchText: {
    fontSize: "12.5px",
    color: "#6B7280"
  },
  switchBtn: {
    background: "none",
    border: "none",
    color: "#009460", // Green of the flag
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    padding: "4px",
    "&:hover": {
      textDecoration: "underline"
    }
  }
};
