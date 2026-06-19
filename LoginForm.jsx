import React, { useState } from "react";
import { loginWithEmail } from "./firebase.js";

/**
 * LoginForm - Composant de connexion pour la plateforme Guinée Livres
 * @param {Object} props
 * @param {Function} props.onSuccess - Callback appelé lors d'une connexion réussie (reçoit l'utilisateur)
 * @param {Function} props.onToggleForm - Callback pour basculer vers le formulaire d'inscription
 */
export default function LoginForm({ onSuccess, onToggleForm }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Veuillez remplir tous les champs requis.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const userCredential = await loginWithEmail(email, password);
      if (onSuccess) {
        onSuccess(userCredential.user);
      }
    } catch (err) {
      console.error("Erreur de connexion:", err);
      // Friendly localized error messages
      switch (err.code) {
        case "auth/invalid-email":
          setError("L'adresse e-mail saisie n'est pas valide.");
          break;
        case "auth/user-not-found":
        case "auth/wrong-password":
        case "auth/invalid-credential":
          setError("Identifiants incorrects. Veuillez vérifier votre e-mail et mot de passe.");
          break;
        case "auth/user-disabled":
          setError("Ce compte a été suspendu par l'administrateur.");
          break;
        default:
          setError("Impossible de s'authentifier : " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.cardContainer}>
      {/* Guinea National Colors Decorative Top Border */}
      <div style={styles.colorBarContainer}>
        <div style={{ ...styles.colorBand, backgroundColor: "#CE1126" }} title="Rouge - Le sang versé pour la liberté" />
        <div style={{ ...styles.colorBand, backgroundColor: "#FCD116" }} title="Jaune - L'or et le soleil de Guinée" />
        <div style={{ ...styles.colorBand, backgroundColor: "#009460" }} title="Vert - La nature et la végétation" />
      </div>

      <div style={styles.cardContent}>
        {/* Brand/Header */}
        <div style={styles.header}>
          <div style={styles.logoCircle}>🇬🇳</div>
          <h2 style={styles.title}>Guinée Livres</h2>
          <p style={styles.subtitle}>Enseignement National & Espace Numérique</p>
        </div>

        {/* Status Error Display */}
        {error && (
          <div style={styles.errorBox}>
            <span style={{ marginRight: "6px" }}>⚠️</span> {error}
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Adresse e-mail valide *</label>
            <div style={styles.inputWrapper}>
              <span style={styles.inputIcon}>✉️</span>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom.prenom@ecole.gn"
                style={styles.inputField}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Mot de passe de sécurité *</label>
            <div style={styles.inputWrapper}>
              <span style={styles.inputIcon}>🔐</span>
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Saisissez votre code confidentiel"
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

          <button 
            type="submit" 
            style={{ 
              ...styles.submitBtn,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1
            }}
            disabled={loading}
          >
            {loading ? "Connexion en cours..." : "Se connecter pour étudier"}
          </button>
        </form>

        {/* Separator / Switch Screen */}
        <div style={styles.switchBox}>
          <span style={styles.switchText}>Nouveau sur Guinée Livres ?</span>
          <button 
            onClick={onToggleForm} 
            style={styles.switchBtn}
            disabled={loading}
          >
            Créer un compte élève ou enseignant
          </button>
        </div>
      </div>
    </div>
  );
}

// Custom Premium styling representing Guinea flag colors and local look-and-feel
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
    marginBottom: "28px"
  },
  logoCircle: {
    fontSize: "36px",
    marginBottom: "12px",
    display: "inline-block",
    animation: "pulse 2s infinite"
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
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "18px"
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
    transition: "border-color 0.15s, box-shadow 0.15s",
    "&:focus": {
      borderColor: "#009460",
      boxShadow: "0 0 0 3px rgba(0, 148, 96, 0.15)"
    }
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
  submitBtn: {
    backgroundColor: "#009460", // Green of the flag
    color: "#FFFFFF",
    border: "none",
    padding: "12px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "700",
    marginTop: "8px",
    boxShadow: "0 4px 6px -1px rgba(0, 148, 96, 0.2)",
    transition: "background-color 0.2s, transform 0.1s",
    "&:hover": {
      backgroundColor: "#007A4F"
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
    color: "#CE1126", // Red of the flag
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    padding: "4px",
    "&:hover": {
      textDecoration: "underline"
    }
  }
};
