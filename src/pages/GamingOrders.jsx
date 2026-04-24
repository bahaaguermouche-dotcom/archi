import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Eye, X, Activity, Circle, Package, CheckCircle2 } from 'lucide-react';
import { db } from '../firebase/config';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { useTheme } from '../context/ThemeContext';
import './GamingOrders.css';

const GamingOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const { setTheme } = useTheme();
    const navigate = useNavigate();

    useEffect(() => {
        setTheme('gaming');
        window.scrollTo(0, 0);
        fetchOrders();
    }, [setTheme]);

    const fetchOrders = async () => {
        try {
            const q = query(collection(db, 'orders'), orderBy('date', 'desc'));
            const querySnapshot = await getDocs(q);
            const fetchedOrders = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            // Filter for gaming universe explicitly or heuristically if universe flag wasn't perfectly kept
            // For now, let's just display all or those containing gaming items
            const gamingOrders = fetchedOrders.filter(order => 
                order.items && order.items.some(item => item.universe === 'gaming')
            );
            
            setOrders(gamingOrders);
        } catch (error) {
            console.error("Erreur d'accès aux archives de déploiement:", error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusInfo = (status) => {
        switch (status) {
            case 'pending':
                return { label: 'EN PRÉPARATION', color: 'status-amber', icon: <Circle size={14} className="pulse" /> };
            case 'shipped':
                return { label: 'EN TRANSIT', color: 'status-cyan', icon: <Package size={14} /> };
            case 'delivered':
                return { label: 'MISSION ACCOMPLIE', color: 'status-green', icon: <CheckCircle2 size={14} /> };
            default:
                return { label: 'ÉTAT INCONNU', color: 'status-gray', icon: <Activity size={14} /> };
        }
    };

    return (
        <div className="gaming-orders-page">
            <nav className="gaming-hud-header">
                <div className="header-logo" onClick={() => navigate('/')}>
                    PORTAL <span className="cyber-text">GAMING</span>
                </div>
                <ul className="hud-nav-links">
                    <li onClick={() => navigate('/category/gaming/tous')}>HUB PRINCIPAL</li>
                    <li className="active">MISSIONS (COMMANDES)</li>
                </ul>
            </nav>

            <div className="mission-journal-container">
                <header className="journal-header">
                    <h1>JOURNAL DE <span className="cyber-text">MISSIONS</span></h1>
                    <p>Historique des déploiements logistiques et statuts opérationnels.</p>
                </header>

                {loading ? (
                    <div className="cyber-loading">ACCÈS AUX ARCHIVES...</div>
                ) : orders.length === 0 ? (
                    <div className="empty-deploy-state no-height">
                        <Activity size={48} className="cyber-icon large" />
                        <h2>AUCUN DÉPLOIEMENT ENREGISTRÉ</h2>
                        <p>L'historique des missions est vide. Visitez le Hub pour lancer un déploiement.</p>
                        <button className="cyber-btn primary" onClick={() => navigate('/category/gaming/tous')}>
                            <ChevronLeft size={16} /> RETOUR AU HUB
                        </button>
                    </div>
                ) : (
                    <div className="mission-list">
                        {orders.map((order, index) => {
                            const status = getStatusInfo(order.status);
                            const totalItems = order.items?.reduce((sum, item) => sum + item.qty, 0) || 0;
                            
                            return (
                                <motion.div 
                                    key={order.id}
                                    className="mission-card-cyber"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <div className="mission-card-header">
                                        <div className="mission-id-block">
                                            <span className="mission-label">ID_MISSION</span>
                                            <span className="mission-value">MSN-{order.id.slice(0, 8).toUpperCase()}</span>
                                        </div>
                                        <div className="mission-date">
                                            {new Date(order.date).toLocaleDateString('fr-FR', {
                                                day: 'numeric', month: 'short', year: 'numeric'
                                            })} // {new Date(order.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute:'2-digit' })}
                                        </div>
                                    </div>
                                    
                                    <div className="mission-card-body">
                                        <div className="mission-info-group">
                                            <span className="mission-label">UNITÉS</span>
                                            <span className="mission-value">{totalItems} MODULES</span>
                                        </div>
                                        <div className="mission-info-group">
                                            <span className="mission-label">COÛT TOTAL</span>
                                            <span className="mission-value cyber-text">{order.total?.toLocaleString() || 0} CR</span>
                                        </div>
                                        <div className="mission-info-group status-group">
                                            <span className="mission-label">STATUT OPÉRATIONNEL</span>
                                            <div className={`mission-status-badge ${status.color}`}>
                                                {status.icon} {status.label}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mission-card-footer">
                                        <button className="cyber-btn inline" onClick={() => setSelectedOrder(order)}>
                                            <Eye size={16} /> ANALYSER LES DONNÉES
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Modal for Order Details */}
            <AnimatePresence>
                {selectedOrder && (
                    <div className="cyber-modal-overlay">
                        <motion.div 
                            className="cyber-modal-content"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                        >
                            <button className="cyber-close-btn" onClick={() => setSelectedOrder(null)}>
                                <X size={24} />
                            </button>
                            
                            <h2 className="modal-title-cyber">DONNÉES DU DÉPLOIEMENT</h2>
                            <div className="modal-ref-line">MSN-{selectedOrder.id.slice(0, 8).toUpperCase()}</div>

                            {/* Timeline Status */}
                            <div className="cyber-timeline">
                                <div className={`timeline-node ${selectedOrder.status !== 'unknown' ? 'active' : ''}`}>
                                    <div className="node-icon"><Circle size={12}/></div>
                                    <span>PRÉPARATION</span>
                                </div>
                                <div className={`timeline-line ${selectedOrder.status === 'shipped' || selectedOrder.status === 'delivered' ? 'active' : ''}`}></div>
                                <div className={`timeline-node ${selectedOrder.status === 'shipped' || selectedOrder.status === 'delivered' ? 'active' : ''}`}>
                                    <div className="node-icon"><Package size={12}/></div>
                                    <span>EN TRANSIT</span>
                                </div>
                                <div className={`timeline-line ${selectedOrder.status === 'delivered' ? 'active' : ''}`}></div>
                                <div className={`timeline-node ${selectedOrder.status === 'delivered' ? 'active' : ''}`}>
                                    <div className="node-icon"><CheckCircle2 size={12}/></div>
                                    <span>LIVRÉE</span>
                                </div>
                            </div>

                            <div className="cyber-modal-grid">
                                <div className="cyber-modal-items">
                                    <h3 className="section-title-cyber">MANIFESTE</h3>
                                    <div className="modal-items-list-cyber">
                                        {selectedOrder.items?.map((item, idx) => (
                                            <div key={idx} className="modal-item-row">
                                                <img src={item.image} alt={item.name} />
                                                <div className="modal-item-info">
                                                    <span className="m-name">{item.name}</span>
                                                    <span className="m-qty">QTY: {item.qty}</span>
                                                </div>
                                                <div className="m-price">{(item.price * item.qty).toLocaleString()} CR</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="cyber-modal-summary">
                                    <h3 className="section-title-cyber">FINANCES</h3>
                                    <div className="cyber-total-row">
                                        <span>SOUS-SYSTÈMES</span>
                                        <span>{selectedOrder.subtotal?.toLocaleString()} CR</span>
                                    </div>
                                    <div className="cyber-total-row">
                                        <span>LOGISTIQUE</span>
                                        <span>{selectedOrder.shipping === 0 ? 'COMPRIS' : `${selectedOrder.shipping} CR`}</span>
                                    </div>
                                    <div className="cyber-total-row">
                                        <span>TAXES</span>
                                        <span>{selectedOrder.taxes?.toLocaleString(undefined, { maximumFractionDigits: 0 })} CR</span>
                                    </div>
                                    <div className="cyber-total-final">
                                        <span>TOTAL</span>
                                        <span className="cyber-grand-total">{selectedOrder.total?.toLocaleString(undefined, { maximumFractionDigits: 0 })} CR</span>
                                    </div>

                                    <h3 className="section-title-cyber" style={{marginTop: '3rem'}}>OPÉRATEUR</h3>
                                    <div className="cyber-addr-info">
                                        <span className="a-name">{selectedOrder.customer?.firstName} {selectedOrder.customer?.lastName}</span>
                                        <span className="a-line">{selectedOrder.customer?.address}</span>
                                        <span className="a-line">{selectedOrder.customer?.zip} {selectedOrder.customer?.city}</span>
                                        <span className="a-line">{selectedOrder.customer?.country}</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default GamingOrders;
