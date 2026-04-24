import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Send, User, LogIn, LayoutDashboard, LogOut, HelpCircle, X, Menu, Home } from 'lucide-react';
import { auth } from '../firebase/config';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import './Navigation.css';

const Navigation = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
        });
        return () => unsubscribe();
    }, []);

    const toggleMenu = () => setIsOpen(!isOpen);

    const handleAction = (path) => {
        setIsOpen(false);
        navigate(path);
    };

    const handleLogout = async () => {
        await signOut(auth);
        setIsOpen(false);
        navigate('/');
    };

    // Animation Variants pour les icônes (Constellation)
    const floatAnimation = {
        y: [0, -15, 0],
        rotate: [0, 2, -2, 0],
        transition: {
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
        }
    };

    return (
        <>
            {/* Icône de déclenchement : Avion + Menu */}
            <div className={`nav-trigger ${isOpen ? 'open' : ''}`} onClick={toggleMenu}>
                <div className="trigger-wrapper">
                    <Send className="plane-icon" size={24} />
                    <div className="menu-lines">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </div>
            </div>

            {/* Overlay de Navigation */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="nav-overlay"
                    >
                        <div className="overlay-content">
                            <div className="constellation-container">
                                
                                {!user ? (
                                    <>
                                        {/* Icône 1: Accueil (Centrale) - Remplace Connexion */}
                                        <motion.div 
                                            animate={floatAnimation}
                                            className="nav-item center"
                                            onClick={() => handleAction('/')}
                                        >
                                            <div className="icon-sphere">
                                                <Home size={40} />
                                            </div>
                                            <span>ACCUEIL</span>
                                        </motion.div>

                                        {/* Icône 2: Inscription (Orbite Gauche) */}
                                        <motion.div 
                                            animate={{
                                                ...floatAnimation,
                                                transition: { ...floatAnimation.transition, delay: 0.5 }
                                            }}
                                            className="nav-item orbit-1"
                                            onClick={() => handleAction('/login')}
                                        >
                                            <div className="icon-sphere">
                                                <User size={30} />
                                            </div>
                                            <span>S'INSCRIRE</span>
                                        </motion.div>

                                        {/* Icône 3: Aide (Orbite Droite) */}
                                        <motion.div 
                                            animate={{
                                                ...floatAnimation,
                                                transition: { ...floatAnimation.transition, delay: 1 }
                                            }}
                                            className="nav-item orbit-2"
                                            onClick={() => handleAction('/')}
                                        >
                                            <div className="icon-sphere">
                                                <HelpCircle size={30} />
                                            </div>
                                            <span>AIDE</span>
                                        </motion.div>
                                    </>
                                ) : (
                                    <>
                                        {/* Icône 1: Centrale (Admin ou Home selon rôle) */}
                                        {user?.email === 'bahaaguermouche@gmail.com' ? (
                                            <motion.div 
                                                animate={floatAnimation}
                                                className="nav-item center"
                                                onClick={() => handleAction('/admin')}
                                            >
                                                <div className="icon-sphere admin">
                                                    <LayoutDashboard size={40} />
                                                </div>
                                                <span>ADMINISTRATION</span>
                                            </motion.div>
                                        ) : (
                                            <motion.div 
                                                animate={floatAnimation}
                                                className="nav-item center"
                                                onClick={() => handleAction('/')}
                                            >
                                                <div className="icon-sphere">
                                                    <Home size={40} />
                                                </div>
                                                <span>HOME</span>
                                            </motion.div>
                                        )}

                                        {/* Icône 2: Profil (Orbite Gauche) */}
                                        <motion.div 
                                            animate={{
                                                ...floatAnimation,
                                                transition: { ...floatAnimation.transition, delay: 0.5 }
                                            }}
                                            className="nav-item orbit-1"
                                            onClick={() => handleAction('/profile')}
                                        >
                                            <div className="icon-sphere">
                                                <User size={30} />
                                            </div>
                                            <span>PROFIL</span>
                                        </motion.div>

                                        {/* Icône 3: Déconnexion (Orbite Droite) */}
                                        <motion.div 
                                            animate={{
                                                ...floatAnimation,
                                                transition: { ...floatAnimation.transition, delay: 1 }
                                            }}
                                            className="nav-item orbit-2"
                                            onClick={handleLogout}
                                        >
                                            <div className="icon-sphere logout">
                                                <LogOut size={30} />
                                            </div>
                                            <span>DÉCONNEXION</span>
                                        </motion.div>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Bouton Fermer */}
                        <motion.button 
                            className="close-overlay"
                            onClick={toggleMenu}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                        >
                            <X size={32} />
                        </motion.button>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Navigation;
