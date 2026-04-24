import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, ShoppingBag, ArrowRight, Printer, Mail } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import './MenOrderSuccess.css';

const MenOrderSuccess = () => {
    const navigate = useNavigate();
    const { setTheme } = useTheme();
    const orderData = JSON.parse(sessionStorage.getItem('lastOrder') || '{}');

    useEffect(() => {
        setTheme('fashion-men');
    }, [setTheme]);

    if (!orderData.orderId) {
        return <div className="no-order">Aucune commande récente trouvée.</div>;
    }

    return (
        <div className="men-success-page">
            <div className="success-content">
                {/* ── GOLD ANIMATED CHECKMARK ── */}
                <div className="success-visual">
                    <motion.div 
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", damping: 12, stiffness: 200 }}
                        className="main-icon-wrapper"
                    >
                        <CheckCircle size={100} strokeWidth={1} />
                        <div className="aura"></div>
                    </motion.div>
                </div>

                <div className="success-text">
                    <motion.h1 
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                    >
                        VOTRE COMMANDE EST CONFIRMÉE
                    </motion.h1>
                    <motion.p 
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="order-id"
                    >
                        RÉFÉRENCE : #{orderData.orderId.toUpperCase()}
                    </motion.p>
                    <motion.p 
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="status-info"
                    >
                        Un e-mail de confirmation détaillant votre acquisition a été envoyé à <strong>{orderData.customer?.email}</strong>.
                    </motion.p>
                </div>

                {/* ── SUMMARY CARD ── */}
                <motion.div 
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    className="order-recap-card"
                >
                    <div className="recap-header">
                        <h3>DÉTAILS DE L'ACQUISITION</h3>
                        <div className="action-links">
                            <button><Printer size={14} /> Imprimer</button>
                            <button><Mail size={14} /> Envoyer</button>
                        </div>
                    </div>
                    
                    <div className="recap-body">
                        <div className="recap-items">
                            {orderData.items?.map((item, idx) => (
                                <div key={idx} className="recap-item-row">
                                    <span>{item.qty}x {item.name}</span>
                                    <span>{item.price.toLocaleString()} €</span>
                                </div>
                            ))}
                        </div>
                        <div className="recap-footer">
                            <div className="total-row">
                                <span>TOTAL</span>
                                <span>{orderData.total?.toLocaleString()} €</span>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* ── FOOTER ACTIONS ── */}
                <div className="success-footer">
                    <button className="gold-btn-full" onClick={() => navigate('/category/fashion-men/orders')}>
                        SUIVRE MA COMMANDE <ArrowRight size={18} />
                    </button>
                    <button className="btn-text" onClick={() => navigate('/category/fashion-men')}>
                        CONTINUER L'EXPLORATION
                    </button>
                </div>
            </div>
            
            {/* ── DECORATIVE ELEMENTS ── */}
            <div className="background-decoration">
                <div className="gold-gradient-top"></div>
                <div className="portal-text">PORTAL AUTHENTIC</div>
            </div>
        </div>
    );
};

export default MenOrderSuccess;
