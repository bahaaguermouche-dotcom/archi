import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Grid as GridIcon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import './Gaming.css';

const Gaming = () => {
    const navigate = useNavigate();
    const { setTheme } = useTheme();

    useEffect(() => {
        setTheme('gaming');
        window.scrollTo(0, 0);
    }, [setTheme]);

    return (
        <div className="gaming-page">
            {/* ── HEADER ── */}
            <nav className="gaming-header">
                <div className="header-logo" onClick={() => navigate('/')}>
                    PORTAL <span className="cyber-text">GAMING</span>
                </div>
                <div className="header-status">
                    <div className="status-dot"></div>
                    <span>SYSTEM ONLINE</span>
                </div>
            </nav>

            {/* ── HERO SECTION ── */}
            <section className="gaming-hero">
                <div className="hero-content">
                    <span className="hero-eyebrow">SYSTÈME OPÉRATIONNEL</span>
                    <h1>
                        PROCHAINE<br />
                        <span className="cyber-text italic">GÉNÉRATION</span>
                    </h1>
                    <p>
                        Accédez à l'élite de l'équipement gaming. Performance brute.
                        Précision absolue. Connectez-vous à l'infrastructure matérielle
                        la plus avancée du secteur.
                    </p>
                    <div className="hero-actions">
                        <button className="cyber-btn primary" onClick={() => navigate('/category/gaming/tous')}>
                            EXPLORER LE HUB <ChevronRight size={18} />
                        </button>
                        <button className="cyber-btn secondary">
                            FLUX DE DONNÉES
                        </button>
                    </div>
                </div>
                <div className="hero-visual">
                    <div className="server-location">
                        <span>LOCALISATION DU SERVEUR</span>
                        <strong>SEC-04 // ORBITAL_HUB</strong>
                    </div>
                    {/* Placeholder for the monitor image */}
                    <div className="hero-img-container">
                        <img 
                            src="https://images.unsplash.com/photo-1542751371-adc38448a05e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80" 
                            alt="Gaming Setup" 
                        />
                        <div className="hero-img-overlay"></div>
                    </div>
                </div>
            </section>

            {/* ── STATS BAR ── */}
            <section className="gaming-stats">
                <div className="stat-box">
                    <span className="stat-label">LATENCE RÉSEAU</span>
                    <div className="stat-value">
                        <strong>0.02ms</strong>
                        <span className="stat-change good">-12% OPTIMISÉ</span>
                    </div>
                </div>
                <div className="stat-box">
                    <span className="stat-label">NŒUDS ACTIFS</span>
                    <div className="stat-value">
                        <strong>1.28M</strong>
                        <span className="stat-change highlight">+4.2% CHARGE</span>
                    </div>
                </div>
                <div className="stat-box">
                    <span className="stat-label">UNITÉS DÉPLOYÉES</span>
                    <div className="stat-value">
                        <strong>14,842</strong>
                        <span className="stat-change neutral">STABLE</span>
                    </div>
                </div>
                <div className="stat-box">
                    <span className="stat-label">UPTIME SYSTÈME</span>
                    <div className="stat-value">
                        <strong>99.99%</strong>
                        <span className="stat-change good">NOMINAL</span>
                    </div>
                </div>
            </section>

            {/* ── SECTORIAL NAVIGATION (BENTO) ── */}
            <section className="sectorial-nav">
                <div className="section-header-cyber">
                    <h2>NAVIGATION SECTORIELLE</h2>
                    <div className="header-line"></div>
                    <GridIcon size={20} className="cyber-icon" />
                </div>

                <div className="bento-grid-cyber">
                    {/* Card 1: Consoles (Tall) */}
                    <motion.div 
                        className="cyber-card tall"
                        whileHover={{ y: -5, boxShadow: '0 10px 30px rgba(0, 229, 255, 0.15)' }}
                        onClick={() => navigate('/category/gaming/consoles')}
                    >
                        <span className="card-badge top-left">ID: CON-S_TIER</span>
                        <div className="card-bg">
                            <img src="https://images.unsplash.com/photo-1665041982909-8a86864a1e49?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Consoles" />
                            <div className="card-overlay"></div>
                        </div>
                        <div className="card-content">
                            <span className="card-type">TYPE: HARDWARE_UNIT</span>
                            <h3>CONSOLES S-TIER</h3>
                            <div className="card-footer">
                                <span>FRÉQUENCE: 5.2GHz</span>
                                <span>MÉMOIRE: 32GB NVMe</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Card 2: Games (Top Middle) */}
                    <motion.div 
                        className="cyber-card"
                        whileHover={{ y: -5, boxShadow: '0 10px 30px rgba(0, 229, 255, 0.15)' }}
                        onClick={() => navigate('/category/gaming/jeux')}
                    >
                        <div className="card-bg">
                            <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTDDYH4ruI1TS4FJm5aRF8CDG-_VAQeHgNtw&s" alt="Jeux" />
                            <div className="card-overlay-gradient"></div>
                        </div>
                        <div className="card-content-overlay">
                            <span className="card-type">DATA_STREAM: ACTIVE</span>
                            <h3>BIBLIOTHÈQUE JEUX</h3>
                        </div>
                    </motion.div>

                    {/* Card 3: Keyboards (Top Right) */}
                    <motion.div 
                        className="cyber-card"
                        whileHover={{ y: -5, boxShadow: '0 10px 30px rgba(0, 229, 255, 0.15)' }}
                        onClick={() => navigate('/category/gaming/claviers')}
                    >
                        <div className="card-bg">
                            <img src="https://images.unsplash.com/photo-1595225476474-87563907a212?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="Claviers" />
                            <div className="card-overlay-gradient"></div>
                        </div>
                        <div className="card-content-overlay">
                            <span className="card-type">MOD: CHRY_BLU</span>
                            <h3>CLAVIERS MÉCA</h3>
                        </div>
                    </motion.div>

                    {/* Card 4: Mice (Bottom Middle) */}
                    <motion.div 
                        className="cyber-card"
                        whileHover={{ y: -5, boxShadow: '0 10px 30px rgba(0, 229, 255, 0.15)' }}
                        onClick={() => navigate('/category/gaming/souris')}
                    >
                        <div className="card-bg">
                            <img src="https://laoufi.com/wp-content/uploads/2022/05/souris-pro-m73.jpg" alt="Souris" />
                            <div className="card-overlay-gradient"></div>
                        </div>
                        <div className="card-content-overlay">
                            <span className="card-type">DPI: 25600_OPT</span>
                            <h3>SOURIS PRÉCISION</h3>
                        </div>
                    </motion.div>

                    {/* Card 5: Chairs (Bottom Right) */}
                    <motion.div 
                        className="cyber-card"
                        whileHover={{ y: -5, boxShadow: '0 10px 30px rgba(0, 229, 255, 0.15)' }}
                        onClick={() => navigate('/category/gaming/chaises')}
                    >
                        <div className="card-bg">
                            <img src="https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="Chaises" />
                            <div className="card-overlay-gradient"></div>
                        </div>
                        <div className="card-content-overlay">
                            <span className="card-type">CORE: ERGO_SKELL</span>
                            <h3>CHAISES ERGONOMIQUES</h3>
                        </div>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};

export default Gaming;
