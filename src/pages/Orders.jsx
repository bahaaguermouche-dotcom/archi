import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { Truck, CheckCircle, HelpCircle, Clock, ShoppingBag, Package, RefreshCw, ChevronDown, ChevronUp, MapPin, Calendar } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { db } from '../firebase/config';
import { collection, query, where, orderBy, getDocs, doc, getDoc } from 'firebase/firestore';
import './Orders.css';

// ─── Configuration des statuts ─────────────────────────────────────────────
const STATUS_FLOW = [
    { key: 'EN_ATTENTE',    label: 'En attente',           desc: 'Commande reçue, en attente de confirmation',      icon: Clock,        color: 'amber' },
    { key: 'CONFIRMEE',     label: 'Confirmée',             desc: 'Votre commande a été acceptée',                   icon: CheckCircle,  color: 'blue' },
    { key: 'EN_PREPARATION',label: 'En préparation',        desc: 'Votre commande est en cours de préparation',      icon: Package,      color: 'blue' },
    { key: 'EXPEDIEE',      label: 'Expédiée',              desc: 'Votre colis est en route',                        icon: Truck,        color: 'violet' },
    { key: 'LIVREE',        label: 'Livrée',                desc: 'Votre commande a été livrée avec succès',         icon: CheckCircle,  color: 'green' },
    { key: 'ANNULEE',       label: 'Annulée',               desc: 'Commande annulée',                                icon: Clock,        color: 'red' },
    // Compatibility with old status values
    { key: 'EN COURS',      label: 'En cours',              desc: 'Commande en traitement',                          icon: Truck,        color: 'blue' },
    { key: 'LIVRÉE',        label: 'Livrée',                desc: 'Commande livrée',                                 icon: CheckCircle,  color: 'green' },
    { key: 'LIVREE',        label: 'Livrée',                desc: 'Commande livrée',                                 icon: CheckCircle,  color: 'green' },
];

const getStatusConfig = (key) => STATUS_FLOW.find(s => s.key === key) || STATUS_FLOW[0];

const FLOW_STEPS = ['EN_ATTENTE', 'CONFIRMEE', 'EN_PREPARATION', 'EXPEDIEE', 'LIVREE'];

// ─── Composant Timeline de statut ──────────────────────────────────────────
const StatusTimeline = ({ status }) => {
    if (status === 'ANNULEE') return (
        <div className="status-cancelled">🚫 Cette commande a été annulée.</div>
    );

    const currentIdx = FLOW_STEPS.indexOf(status);
    const effectiveIdx = currentIdx === -1 ? 0 : currentIdx; // fallback to first

    return (
        <div className="status-timeline">
            {FLOW_STEPS.map((step, idx) => {
                const cfg = getStatusConfig(step);
                const Icon = cfg.icon;
                const done = idx < effectiveIdx;
                const active = idx === effectiveIdx;
                return (
                    <div key={step} className={`timeline-step ${done ? 'done' : ''} ${active ? 'active' : ''}`}>
                        <div className="step-connector">
                            {idx > 0 && <div className={`connector-line ${done || active ? 'filled' : ''}`}></div>}
                        </div>
                        <div className={`step-dot ${done ? 'done' : ''} ${active ? 'active' : ''}`}>
                            <Icon size={14} />
                        </div>
                        <div className="step-info">
                            <span className="step-label">{cfg.label}</span>
                            {active && <span className="step-desc">{cfg.desc}</span>}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

// ─── Composant Carte Commande ───────────────────────────────────────────────
const OrderCard = ({ order }) => {
    const [expanded, setExpanded] = useState(false);
    const cfg = getStatusConfig(order.status);

    const formatDate = (ts) => {
        if (!ts) return '—';
        const date = ts.toDate ? ts.toDate() : new Date(ts);
        return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="order-card"
        >
            {/* En-tête carte */}
            <div className="order-card-header" onClick={() => setExpanded(!expanded)}>
                <div className="order-main">
                    <div className={`order-status-icon ${cfg.color}`}>
                        <cfg.icon size={20} />
                    </div>
                    <div className="order-info">
                        <div className="order-id-row">
                            <span className="order-id">#{order.id.slice(0, 8).toUpperCase()}</span>
                            <span className={`status-badge ${cfg.color}`}>{cfg.label.toUpperCase()}</span>
                        </div>
                        <div className="order-meta">
                            <span className="order-date">
                                <Calendar size={12} /> {formatDate(order.createdAt)}
                            </span>
                            <span className="order-dot">•</span>
                            <span className="order-price">
                                {order.total?.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
                            </span>
                            {order.customer?.city && (
                                <>
                                    <span className="order-dot">•</span>
                                    <MapPin size={12} />
                                    <span className="order-city">{order.customer.city}</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <div className="order-actions">
                    <div className="order-items-mini">
                        {order.items?.slice(0, 3).map((item, i) => (
                            <div key={i} className="mini-img" style={{ zIndex: 10 - i }}>
                                {item.image
                                    ? <img src={item.image} alt={item.name} />
                                    : <ShoppingBag size={16} />
                                }
                            </div>
                        ))}
                        {(order.items?.length || 0) > 3 && (
                            <div className="mini-img more-items">+{order.items.length - 3}</div>
                        )}
                    </div>
                    <button className={`expand-btn ${expanded ? 'open' : ''}`}>
                        {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                </div>
            </div>

            {/* Détail expandable */}
            <AnimatePresence>
                {expanded && (
                    <motion.div
                        key="details"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="order-details-panel"
                    >
                        {/* Timeline statut */}
                        <div className="detail-section">
                            <h4>Suivi de la commande</h4>
                            <StatusTimeline status={order.status} />
                        </div>

                        {/* Articles */}
                        <div className="detail-section">
                            <h4>Articles commandés ({order.items?.length || 0})</h4>
                            <div className="detail-items-list">
                                {order.items?.map((item, i) => (
                                    <div key={i} className="detail-item-row">
                                        <div className="detail-item-img">
                                            {item.image
                                                ? <img src={item.image} alt={item.name} />
                                                : <ShoppingBag size={16} />
                                            }
                                        </div>
                                        <div className="detail-item-info">
                                            <span className="detail-item-name">{item.name}</span>
                                            <span className="detail-item-variant">
                                                Taille: {item.selectedSize} · {item.selectedColor?.name} · Qté: {item.qty}
                                            </span>
                                        </div>
                                        <span className="detail-item-price">
                                            {(item.price * item.qty).toLocaleString('fr-FR')} €
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Récapitulatif financier et adresse */}
                        <div className="detail-section detail-two-col">
                            <div>
                                <h4>Récapitulatif</h4>
                                <div className="detail-bill">
                                    <div className="detail-row"><span>Sous-total</span><span>{order.subtotal?.toLocaleString('fr-FR')} €</span></div>
                                    <div className="detail-row"><span>Livraison ({order.deliveryMethod === 'express' ? 'Express' : 'Standard'})</span><span>{order.shipping === 0 ? 'Gratuit' : `${order.shipping} €`}</span></div>
                                    <div className="detail-row"><span>Taxes (20%)</span><span>{order.taxes?.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €</span></div>
                                    <div className="detail-row total"><span>Total</span><span>{order.total?.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €</span></div>
                                </div>
                            </div>
                            <div>
                                <h4>Adresse de livraison</h4>
                                <div className="detail-address">
                                    <p>{order.customer?.firstName} {order.customer?.lastName}</p>
                                    <p>{order.customer?.address}</p>
                                    <p>{order.customer?.zip} {order.customer?.city}</p>
                                    <p>{order.customer?.email}</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

// ─── Page principale Orders ─────────────────────────────────────────────────
const Orders = () => {
    const navigate = useNavigate();
    const { theme, setTheme } = useTheme();
    const { user } = useAuth();
    const { cartItems } = useCart();
    const currentUniverse = theme === 'fashion-men' ? 'men' : 'women';
    const currentCartCount = cartItems.filter(i => i.universe === currentUniverse).reduce((sum, i) => sum + i.qty, 0);
    const [activeTab, setActiveTab] = useState('Toutes');
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshKey, setRefreshKey] = useState(0);
    const location = useLocation();
 
    useEffect(() => {
        if (location.pathname.includes('/category/fashion-men')) {
            setTheme('fashion-men');
        } else if (location.pathname.includes('/category/fashion-women')) {
            setTheme('fashion-women');
        }
    }, [location.pathname, setTheme]);

    const tabs = ['Toutes', 'En attente', 'En cours', 'Livrées'];

    useEffect(() => {
        const fetchOrders = async () => {
            setLoading(true);
            try {
                let results = [];

                if (user) {
                    // Connecté → récupérer par userId
                    const q = query(
                        collection(db, 'orders'),
                        where('userId', '==', user.uid)
                    );
                    const snap = await getDocs(q);
                    results = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                }

                // Pour les visiteurs (ou fallback pour les connectés qui ont des commandes locales)
                const stored = JSON.parse(localStorage.getItem('myOrderIds') || '[]');
                if (stored.length > 0) {
                    const localIds = stored.map(o => o.id);
                    // On ne récupère que les IDs qu'on n'a pas déjà récupérés via userId
                    const missingIds = localIds.filter(id => !results.find(r => r.id === id));
                    
                    if (missingIds.length > 0) {
                        const chunks = [];
                        for (let i = 0; i < missingIds.length; i += 30) chunks.push(missingIds.slice(i, i + 30));

                        for (const chunk of chunks) {
                            const q = query(collection(db, 'orders'), where('__name__', 'in', chunk));
                            const snap = await getDocs(q);
                            snap.docs.forEach(d => results.push({ id: d.id, ...d.data() }));
                        }
                    }
                }

                // Trier systématiquement par date décroissante en mémoire
                results.sort((a, b) => {
                    const ta = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt || 0);
                    const tb = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt || 0);
                    return tb - ta;
                });

                // Filtrer par univers selon le thème actuel
                const currentUniverse = theme === 'fashion-men' ? 'men' : 'women';
                const filteredResults = results.filter(order => {
                    // Les nouvelles commandes ont une clé universe, les anciennes sont acceptées par défaut
                    if (!order.universe) return true; 
                    return order.universe === currentUniverse;
                });

                setOrders(filteredResults);
            } catch (err) {
                console.error('Erreur chargement commandes:', err);
                setOrders([]);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [user, refreshKey]);

    const filteredOrders = orders.filter(o => {
        if (activeTab === 'Toutes') return true;
        if (activeTab === 'En attente') return o.status === 'EN_ATTENTE';
        if (activeTab === 'En cours') return ['CONFIRMEE', 'EN_PREPARATION', 'EXPEDIEE', 'EN COURS'].includes(o.status);
        if (activeTab === 'Livrées') return ['LIVREE', 'LIVRÉE', 'LIVREE'].includes(o.status);
        return false;
    });

    const tabCounts = {
        'Toutes': orders.length,
        'En attente': orders.filter(o => o.status === 'EN_ATTENTE').length,
        'En cours': orders.filter(o => ['CONFIRMEE', 'EN_PREPARATION', 'EXPEDIEE', 'EN COURS'].includes(o.status)).length,
        'Livrées': orders.filter(o => ['LIVREE', 'LIVRÉE', 'LIVREE'].includes(o.status)).length,
    };

    return (
        <div className={`orders-page ${theme === 'fashion-men' ? 'men-theme' : ''}`}>
            {/* Header Premium Plein Écran */}
            <nav className={`fashion-header ${theme === 'fashion-men' ? 'dark' : ''}`}>
                <div className="header-logo" onClick={() => navigate('/')}>
                    PORTAL <span>{theme === 'fashion-men' ? 'HOMME' : 'FEMME'}</span>
                </div>
                <ul className="header-nav-links">
                    <li onClick={() => navigate(theme === 'fashion-men' ? '/category/fashion-men/tous' : '/category/fashion-women/dresses')}>SHOPPING</li>
                    <li className="active">COMMANDES</li>
                </ul>
                <div className="header-actions">
                    <button className="cart-trigger" onClick={() => navigate('/checkout')}>
                        <ShoppingBag size={20} />
                        {currentCartCount > 0 && <span className="cart-count">{currentCartCount}</span>}
                    </button>
                </div>
            </nav>

            <div className="orders-container">
                <header className="orders-header">

                <div className="orders-header-row">
                    <div>
                        <h1 className="orders-title">Mes commandes</h1>
                        <p className="orders-desc">
                            {user
                                ? `Connecté en tant que : ${user.email}`
                                : 'Vos commandes récentes sont affichées. Connectez-vous pour l\'historique complet.'
                            }
                        </p>
                    </div>
                    <div className="orders-header-actions">
                        <button className="refresh-btn" onClick={() => setRefreshKey(k => k + 1)} title="Actualiser">
                            <RefreshCw size={18} />
                        </button>
                        {!user && (
                            <button className="login-cta" onClick={() => navigate('/login')}>
                                Se connecter
                            </button>
                        )}
                    </div>
                </div>
            </header>

            <nav className="orders-tabs">
                {tabs.map(tab => (
                    <button
                        key={tab}
                        className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                    >
                        {tab}
                        {tabCounts[tab] > 0 && (
                            <span className="tab-count">{tabCounts[tab]}</span>
                        )}
                        {activeTab === tab && <motion.div layoutId="tab-underline" className="tab-underline" />}
                    </button>
                ))}
            </nav>

            {loading ? (
                <div className="orders-loading">
                    <RefreshCw size={32} className="spin-icon" />
                    <span>Chargement de vos commandes…</span>
                </div>
            ) : filteredOrders.length === 0 ? (
                <div className="orders-empty">
                    <ShoppingBag size={56} className="empty-orders-icon" />
                    <h3>
                        {activeTab === 'Toutes'
                            ? 'Aucune commande trouvée'
                            : `Aucune commande "${activeTab}"`
                        }
                    </h3>
                    <p>
                        {activeTab === 'Toutes' && !user
                            ? 'Vos commandes apparaissent ici dès votre premier achat.'
                            : activeTab === 'Toutes' && user
                            ? 'Vous n\'avez pas encore passé de commande.'
                            : `Aucune commande avec le statut "${activeTab}".`
                        }
                    </p>
                    <button className="submit-btn-sm" onClick={() => navigate(theme === 'fashion-men' ? '/category/fashion-men/tous' : '/category/fashion-women/dresses')}>
                        Découvrir la collection
                    </button>
                </div>
            ) : (
                <div className="orders-list">
                    {filteredOrders.map(order => (
                        <OrderCard key={order.id} order={order} />
                    ))}
                </div>
            )}

            <div className="support-banner">
                <div className="support-content">
                    <h2>Besoin d'aide avec une commande ?</h2>
                    <p>Notre service client est disponible 24/7 pour toutes vos questions.</p>
                    <button className="support-btn">Contacter le support</button>
                </div>
                <div className="support-illustration">
                    <HelpCircle size={140} className="help-bg-icon" />
                </div>
            </div>
            </div>
        </div>
    );
};

export default Orders;
