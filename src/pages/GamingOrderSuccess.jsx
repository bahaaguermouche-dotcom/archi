import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Terminal, ShieldCheck, Copy, ChevronRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import './GamingOrderSuccess.css';

const GamingOrderSuccess = () => {
    const navigate = useNavigate();
    const { setTheme } = useTheme();

    useEffect(() => {
        setTheme('gaming');
        window.scrollTo(0, 0);
    }, [setTheme]);

    const orderData = JSON.parse(sessionStorage.getItem('lastOrder') || '{}');
    const missionId = orderData.orderId ? orderData.orderId.substring(0, 8).toUpperCase() : Math.random().toString(36).substring(2, 10).toUpperCase();

    return (
        <div className="gaming-success-page">
            <nav className="gaming-hud-header">
                <div className="header-logo" onClick={() => navigate('/')}>
                    PORTAL <span className="cyber-text">GAMING</span>
                </div>
                <ul className="hud-nav-links">
                    <li onClick={() => navigate('/category/gaming/tous')}>HUB PRINCIPAL</li>
                    <li onClick={() => navigate('/category/gaming/orders')}>MISSIONS (COMMANDES)</li>
                </ul>
            </nav>

            <div className="cyber-success-container">
                <motion.div 
                    className="success-console-cyber"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                >
                    <div className="console-header-cyber">
                        <span className="console-dot-cyber"></span>
                        <span className="console-dot-cyber"></span>
                        <span className="console-dot-cyber"></span>
                        <div className="console-title-cyber">TERMINAL_SEC-04 // CONNEXION ÉTABLIE</div>
                    </div>
                    
                    <div className="console-body-cyber">
                        <Terminal size={48} className="success-icon-cyber" />
                        
                        <h1 className="success-title-cyber">DÉPLOIEMENT <span className="color-green">CONFIRMÉ</span></h1>
                        
                        <p className="success-message-cyber">
                            La transaction sécurisée a été acceptée. Les unités demandées sont en cours de préparation pour l'extraction vers vos coordonnées.
                        </p>

                        <div className="mission-id-box">
                            <span className="mission-label">ID_MISSION (RÉFÉRENCE)</span>
                            <div className="mission-id-row">
                                <ShieldCheck size={18} className="cyber-icon" />
                                <strong>MSN-{missionId}</strong>
                                <Copy size={16} className="cyber-icon clickable" onClick={() => navigator.clipboard.writeText(`MSN-${missionId}`)} />
                            </div>
                        </div>

                        {orderData.items && orderData.items.length > 0 && (
                            <div className="mission-summary-cyber">
                                <div className="summary-header">RÉSUMÉ DU MANIFESTE</div>
                                <div className="summary-items">
                                    {orderData.items.map((item, idx) => (
                                        <div key={idx} className="summary-item-row">
                                            <span>{item.qty}x {item.name}</span>
                                            <span className="cyber-text">{(item.price * item.qty).toLocaleString()} CR</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="summary-total-row">
                                    <span>RÉCUPÉRATION CR</span>
                                    <span className="cyber-text"><strong>{orderData.total?.toLocaleString()} CR</strong></span>
                                </div>
                            </div>
                        )}

                        <div className="cyber-success-actions">
                            <button className="cyber-btn primary" onClick={() => navigate('/category/gaming/orders')}>
                                <ChevronRight size={16} /> JOURNAL DE MISSIONS
                            </button>
                            <button className="cyber-btn secondary" onClick={() => navigate('/category/gaming/tous')}>
                                RETOUR AU HUB
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* Background decorative elements */}
                <div className="cyber-bg-lines"></div>
                <div className="cyber-bg-grid"></div>
            </div>
        </div>
    );
};

export default GamingOrderSuccess;
