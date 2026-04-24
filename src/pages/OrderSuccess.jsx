import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Check, ShoppingBag, List, MapPin, Calendar, Clock, ChevronRight } from 'lucide-react';
import './OrderSuccess.css';

const OrderSuccess = () => {
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);

    useEffect(() => {
        try {
            const saved = sessionStorage.getItem('lastOrder');
            if (saved) {
                setOrder(JSON.parse(saved));
                sessionStorage.removeItem('lastOrder');
            }
        } catch {
            // si pas de commande en session, afficher une page neutre
        }
    }, []);

    // Date de livraison estimée : +5 jours ouvrés
    const getEstimatedDelivery = (orderDate) => {
        const date = orderDate ? new Date(orderDate) : new Date();
        date.setDate(date.getDate() + 5);
        return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    const shortId = order?.orderId ? order.orderId.slice(0, 8).toUpperCase() : 'FR-' + Math.floor(Math.random() * 90000 + 10000);

    return (
        <div className="success-page">
            <header className="success-hero">
                <div className="hero-img-container">
                    <img
                        src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop"
                        alt="Fashion"
                        className="petals-img"
                    />
                    <div className="hero-overlay"></div>
                </div>
            </header>

            <main className="success-content">
                <motion.div
                    className="success-icon-wrapper"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                >
                    <div className="check-circle">
                        <Check size={32} strokeWidth={3} />
                    </div>
                </motion.div>

                <motion.h1
                    className="success-title"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    Merci pour votre commande !
                </motion.h1>
                <motion.p
                    className="success-message"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                >
                    Votre commande a été confirmée et sera préparée avec le plus grand soin.
                    {order?.customer?.email && (
                        <> Un récapitulatif a été envoyé à <strong>{order.customer.email}</strong></>
                    )}.
                </motion.p>

                <motion.div
                    className="info-grid"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <div className="info-box">
                        <span className="info-label">NUMÉRO DE COMMANDE</span>
                        <span className="info-value highlight">#{shortId}</span>
                    </div>
                    <div className="info-box">
                        <Calendar size={16} />
                        <span className="info-label">LIVRAISON ESTIMÉE</span>
                        <span className="info-value">{getEstimatedDelivery(order?.createdAt)}</span>
                    </div>
                    {order?.customer?.city && (
                        <div className="info-box">
                            <MapPin size={16} />
                            <span className="info-label">ADRESSE</span>
                            <span className="info-value">{order.customer.address}, {order.customer.zip} {order.customer.city}</span>
                        </div>
                    )}
                </motion.div>

                {order?.items && order.items.length > 0 && (
                    <motion.section
                        className="order-recap"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 }}
                    >
                        <div className="recap-header">
                            <h3>Récapitulatif</h3>
                            <span className="items-count">{order.items.length} article{order.items.length > 1 ? 's' : ''}</span>
                        </div>

                        <div className="recap-list">
                            {order.items.map((item, idx) => (
                                <div key={idx} className="recap-item">
                                    <div className="item-icon-box">
                                        {item.image
                                            ? <img src={item.image} alt={item.name} className="recap-thumb" />
                                            : <ShoppingBag size={20} />
                                        }
                                    </div>
                                    <div className="item-info">
                                        <span className="name">{item.name}</span>
                                        <span className="variant">
                                            {item.selectedSize} · {item.selectedColor?.name} · Qté : {item.qty}
                                        </span>
                                    </div>
                                    <div className="item-meta">
                                        <span className="price">{(item.price * item.qty).toLocaleString('fr-FR')} €</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="recap-footer">
                            <div className="footer-row">
                                <span>Sous-total</span>
                                <span>{order.subtotal?.toLocaleString('fr-FR')} €</span>
                            </div>
                            <div className="footer-row">
                                <span>Livraison ({order.deliveryMethod === 'express' ? 'Express' : 'Standard'})</span>
                                <span>{order.shipping === 0 ? 'Gratuit' : `${order.shipping},00 €`}</span>
                            </div>
                            {order.discount > 0 && (
                                <div className="footer-row discount-applied">
                                    <span>Réduction {order.couponCode ? `(${order.couponCode})` : ''}</span>
                                    <span>-{order.discount?.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €</span>
                                </div>
                            )}
                            <div className="footer-row">
                                <span>Taxes (20%)</span>
                                <span>{order.taxes?.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €</span>
                            </div>
                            <div className="total-final">
                                <span>Total</span>
                                <span className="final-price">{order.total?.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €</span>
                            </div>
                        </div>
                    </motion.section>
                )}

                <div className="success-actions">
                    {/* Bandeau de suivi de statut */}
                    <motion.div
                        className="order-status-banner"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8 }}
                        onClick={() => navigate('/category/fashion-women/orders')}
                    >
                        <div className="status-banner-left">
                            <div className="status-dot-pulse"></div>
                            <div>
                                <span className="status-banner-title">Statut : En attente de confirmation</span>
                                <span className="status-banner-sub">Votre commande a été reçue et est en cours de traitement.</span>
                            </div>
                        </div>
                        <ChevronRight size={20} className="status-banner-arrow" />
                    </motion.div>

                    <button className="primary-btn" onClick={() => navigate('/category/fashion-women/dresses')}>
                        <ShoppingBag size={18} /> Continuer mes achats
                    </button>
                    <button className="secondary-btn" onClick={() => navigate('/category/fashion-women/orders')}>
                        <List size={18} /> Voir mes commandes
                    </button>
                </div>
            </main>
        </div>
    );
};

export default OrderSuccess;
