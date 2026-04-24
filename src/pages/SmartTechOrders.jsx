import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ShoppingBag, User, HelpCircle } from 'lucide-react';
import { db } from '../firebase/config';
import { collection, query, where, getDocs } from 'firebase/firestore';
import './SmartTechOrders.css';
import './SmartTech.css';

const TechHeader = () => {
    const navigate = useNavigate();
    return (
        <header className="tech-header">
            <div className="tech-logo" onClick={() => navigate('/category/smart-tech')}>
                Portal <span style={{ fontWeight: 300 }}>Tech</span>
            </div>
            <nav className="tech-nav">
                <button className="tech-nav-link" onClick={() => navigate('/category/smart-tech')}>Accueil</button>
                <button className="tech-nav-link" onClick={() => navigate('/category/smart-tech/tous')}>Produits</button>
                <button className="tech-nav-link" onClick={() => navigate('/category/smart-tech/orders')}>Commandes</button>
            </nav>
            <div className="tech-header-actions">
                <button className="tech-icon-btn" onClick={() => navigate('/checkout/smart-tech')}><ShoppingBag size={18} /></button>
            </div>
        </header>
    );
};

const SmartTechOrders = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('Toutes');
    const tabs = ['Toutes', 'En attente', 'En cours', 'Livrées', 'Annulées'];

    useEffect(() => {
        const fetchTechOrders = async () => {
            setLoading(true);
            try {
                // Here we fetch orders generically, but we can filter by category="smart-tech" if implemented
                const q = query(collection(db, 'orders'), where('category', '==', 'smart-tech'));
                const snap = await getDocs(q);
                let fetchedOrders = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

                // Add in session storage data for non-logged users if missing
                const sessionOrder = sessionStorage.getItem('lastOrder');
                if (sessionOrder) {
                    const parsed = JSON.parse(sessionOrder);
                    if (!fetchedOrders.find(o => o.id === parsed.id)) {
                        fetchedOrders.push(parsed);
                    }
                }

                // Sort by date desc
                fetchedOrders.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

                setOrders(fetchedOrders);
            } catch (err) {
                console.error("Erreur de récupération des commandes", err);
            } finally {
                setLoading(false);
            }
        };

        fetchTechOrders();
    }, []);

    const filteredOrders = orders.filter(o => {
        if (activeTab === 'Toutes') return true;
        
        // Simulating status filtering based on basic statuses
        if (activeTab === 'En attente') return o.status === 'pending' || o.status === 'EN_ATTENTE';
        if (activeTab === 'En cours') return o.status === 'processing' || o.status === 'CONFIRMEE' || o.status === 'EXPEDIEE';
        if (activeTab === 'Livrées') return o.status === 'delivered' || o.status === 'LIVREE';
        if (activeTab === 'Annulées') return o.status === 'cancelled' || o.status === 'ANNULEE';

        return false;
    });

    const getStatusText = (status) => {
        switch(status) {
            case 'pending': case 'EN_ATTENTE': return { text: 'En attente de confirmation', color: 'orange' };
            case 'processing': case 'CONFIRMEE': case 'EXPEDIEE': return { text: 'En cours de préparation', color: 'blue' };
            case 'delivered': case 'LIVREE': return { text: 'Livrée', color: 'green' };
            case 'cancelled': case 'ANNULEE': return { text: 'Annulée', color: 'red' };
            default: return { text: 'En attente', color: 'orange' };
        }
    };

    return (
        <div className="tech-orders-page">
            <TechHeader />

            <div className="tech-orders-container">
                <div className="tech-orders-header">
                    <div>
                        <h1 className="tech-orders-title">Mes commandes</h1>
                        <p className="tech-orders-subtitle">Consultez l'historique et le suivi de vos achats Portal Tech.</p>
                    </div>
                </div>

                <div className="tech-orders-tabs">
                    {tabs.map(tab => {
                        const count = orders.filter(o => {
                            if (tab === 'Toutes') return true;
                            if (tab === 'En attente') return o.status === 'pending' || o.status === 'EN_ATTENTE';
                            if (tab === 'En cours') return o.status === 'processing' || o.status === 'CONFIRMEE' || o.status === 'EXPEDIEE';
                            if (tab === 'Livrées') return o.status === 'delivered' || o.status === 'LIVREE';
                            if (tab === 'Annulées') return o.status === 'cancelled' || o.status === 'ANNULEE';
                            return false;
                        }).length;

                        return (
                            <button 
                                key={tab}
                                className={`tech-tab-btn ${activeTab === tab ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab)}
                            >
                                {tab}
                                {count > 0 && <span className="tech-tab-count">{count}</span>}
                                {activeTab === tab && (
                                    <motion.div layoutId="underline" className="tech-tab-underline" />
                                )}
                            </button>
                        );
                    })}
                </div>

                {loading ? (
                    <div className="tech-order-empty">Chargement...</div>
                ) : filteredOrders.length === 0 ? (
                    <div className="tech-order-empty">
                        <ShoppingBag size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                        <h3>Aucune commande {activeTab !== 'Toutes' ? activeTab.toLowerCase() : ''}</h3>
                        <p style={{ marginBottom: '2rem' }}>Vous n'avez pas encore de commande dans cette section.</p>
                        <button className="tech-btn tech-btn-primary" onClick={() => navigate('/category/smart-tech/tous')}>
                            Explorer la boutique
                        </button>
                    </div>
                ) : (
                    <div className="tech-orders-list">
                        {filteredOrders.map(order => {
                            const status = getStatusText(order.status);
                            const orderId = order.id.substring(0, 10).toUpperCase();

                            return (
                                <motion.div 
                                    key={order.id} 
                                    className="tech-order-card"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    <div className="tech-order-card-header">
                                        <div className="tech-order-info-group">
                                            <span className="tech-order-label">N° de commande</span>
                                            <span className="tech-order-value">{orderId}</span>
                                        </div>
                                        <div className="tech-order-info-group">
                                            <span className="tech-order-label">Date d'achat</span>
                                            <span className="tech-order-value">{order.date ? new Date(order.date).toLocaleDateString('fr-FR') : 'Récente'}</span>
                                        </div>
                                        <div className="tech-order-info-group">
                                            <span className="tech-order-label">Total</span>
                                            <span className="tech-order-value">{order.total ? order.total.toLocaleString() : '0'} €</span>
                                        </div>
                                        <div className="tech-order-info-group" style={{ alignItems: 'flex-end' }}>
                                            <span className="tech-order-status">
                                                <span className={`tech-status-dot ${status.color}`}></span>
                                                {status.text}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="tech-order-items">
                                        {order.items?.map((item, idx) => (
                                            <div key={idx} className="tech-order-item-row">
                                                {item.image ? (
                                                    <img src={item.image.replace('via.placeholder.com', 'placehold.co')} alt={item.name} className="tech-order-item-img" />
                                                ) : (
                                                    <div className="tech-order-item-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <ShoppingBag size={24} style={{ opacity: 0.3 }} />
                                                    </div>
                                                )}
                                                <div className="tech-order-item-details">
                                                    <div className="tech-order-item-name">{item.name}</div>
                                                    <div className="tech-order-item-config">
                                                        {item.capacity} {item.color && `• ${item.color}`} · Qté: {item.qty}
                                                    </div>
                                                    <div style={{ fontWeight: 500, marginTop: '0.5rem' }}>
                                                        {(item.price * item.qty).toLocaleString()} €
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}

                <div style={{ marginTop: '4rem', padding: '2rem', background: 'var(--tech-surface)', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Besoin d'aide ?</h3>
                        <p style={{ color: 'var(--tech-text-secondary)' }}>Nos spécialistes sont disponibles pour vous accompagner 24h/24.</p>
                    </div>
                    <button className="tech-btn-support">
                        <HelpCircle size={18} />
                        Contacter l'assistance
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SmartTechOrders;
