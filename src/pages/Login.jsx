import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, ChevronRight, User } from 'lucide-react';
import { db, auth, googleProvider } from '../firebase/config';
import { signInWithEmailAndPassword, signInWithPopup, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import './Login.css';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [isLogin, setIsLogin] = useState(true);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const syncUserToFirestore = async (user, customName = null) => {
        const userRef = doc(db, 'users', user.uid);
        await setDoc(userRef, {
            uid: user.uid,
            email: user.email,
            displayName: customName || user.displayName || '',
            photoURL: user.photoURL || '',
            lastLogin: serverTimestamp(),
            createdAt: user.metadata.creationTime ? new Date(user.metadata.creationTime).toISOString() : serverTimestamp()
        }, { merge: true });
    };

    const handleAuth = async (e) => {
        e.preventDefault();
        if (loading) return;
        setLoading(true);
        setError('');
        try {
            if (isLogin) {
                const userCredential = await signInWithEmailAndPassword(auth, email, password);
                await syncUserToFirestore(userCredential.user);
                navigate('/');
            } else {
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                if (name) {
                    await updateProfile(userCredential.user, { displayName: name });
                }
                await syncUserToFirestore(userCredential.user, name);
                // Redirection vers le profil après inscription pour finaliser (localisation)
                navigate('/profile');
            }
        } catch (err) {
            if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
                setError('Identifiants invalides.');
            } else if (err.code === 'auth/email-already-in-use') {
                setError('Cet e-mail est déjà utilisé.');
            } else {
                setError('Une erreur est survenue.');
            }
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        if (loading) return;
        setLoading(true);
        setError('');
        try {
            // Configuration pour forcer la sélection du compte
            googleProvider.setCustomParameters({ prompt: 'select_account' });
            const result = await signInWithPopup(auth, googleProvider);
            await syncUserToFirestore(result.user);
            navigate('/');
        } catch (err) {
            if (err.code === 'auth/popup-blocked') {
                setError('La fenêtre de connexion a été bloquée par votre navigateur.');
            } else if (err.code === 'auth/cancelled-popup-request') {
                setError('Connexion annulée.');
            } else {
                setError('Erreur de configuration Firebase ou de connexion.');
            }
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="login-card"
            >
                <header className="login-header">
                    <div className="login-logo">PORTAL LUXURY</div>
                    <h1>{isLogin ? 'Bon Retour' : 'Bienvenue'}</h1>
                    <p>
                        {isLogin 
                            ? 'Connectez-vous pour accéder à votre espace de prestige.' 
                            : 'Créez votre accès exclusif aux univers Portal.'}
                    </p>
                </header>

                <form className="login-form" onSubmit={handleAuth}>
                    {error && <div className="login-error">{error}</div>}
                    
                    {!isLogin && (
                        <div className="login-input-group">
                            <label>NOM COMPLET</label>
                            <div className="input-with-icon">
                                <User size={18} />
                                <input 
                                    type="text" 
                                    placeholder="Jean Dupont" 
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required={!isLogin}
                                />
                            </div>
                        </div>
                    )}

                    <div className="login-input-group">
                        <label>ADRESSE E-MAIL</label>
                        <div className="input-with-icon">
                            <Mail size={18} />
                            <input 
                                type="email" 
                                placeholder="votre@mail.com" 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="login-input-group">
                        <label>MOT DE PASSE</label>
                        <div className="input-with-icon">
                            <Lock size={18} />
                            <input 
                                type="password" 
                                placeholder="••••••••" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button className="login-submit-btn" disabled={loading} type="submit">
                        {loading ? 'Traitement...' : <>{isLogin ? 'SE CONNECTER' : "S'INSCRIRE"} <ChevronRight size={18} /></>}
                    </button>
                </form>

                <div className="login-mode-toggle">
                    <p>
                        {isLogin ? "Vous n'avez pas encore de compte ?" : "Vous avez déjà un compte ?"}
                        <button onClick={() => setIsLogin(!isLogin)} className="text-link">
                            {isLogin ? "S'inscrire" : "Se connecter"}
                        </button>
                    </p>
                </div>

                <div className="login-divider">
                    <span>OU</span>
                </div>

                <div className="social-login">
                    <button className="google-btn" onClick={handleGoogleLogin}>
                        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" />
                        Continuer avec Google
                    </button>
                </div>

                <footer className="login-footer">
                    <p>© 2026 Portal Luxury. Expérience exclusive.</p>
                </footer>
            </motion.div>

            {/* Background elements */}
            <div className="login-bg-overlay"></div>
            <div className="login-bg-glow"></div>
        </div>
    );
};

export default Login;
