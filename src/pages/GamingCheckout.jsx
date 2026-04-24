import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Terminal, Server, MapPin } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { db } from '../firebase/config';
import { collection, addDoc, writeBatch, doc, increment } from 'firebase/firestore';
import './GamingCheckout.css';

const GamingCheckout = () => {
    const navigate = useNavigate();
    const { setTheme } = useTheme();
    const { cartItems, clearCart } = useCart();
    
    // Filter cart for gaming universe
    const gamingCart = cartItems.filter(item => item.universe === 'gaming');

    const [form, setForm] = useState({
        firstName: '',
        lastName: '',
        email: '',
        address: '',
        city: '',
        zip: '',
        country: 'France'
    });
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setTheme('gaming');
        window.scrollTo(0, 0);
    }, [setTheme]);

    const subtotal = gamingCart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = subtotal > 500 ? 0 : 15; // 15 CR flat rate, free over 500
    const taxes = subtotal * 0.20;
    const total = subtotal + shipping + taxes;

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const validate = () => {
        let errs = {};
        if (!form.firstName) errs.firstName = "ID requis.";
        if (!form.lastName) errs.lastName = "Code requises.";
        if (!form.email) errs.email = "Canal de com requis.";
        if (!form.address) errs.address = "Coordonnées requises.";
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleCheckout = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        
        setIsSubmitting(true);
        try {
            const orderRef = await addDoc(collection(db, 'orders'), {
                customer: form,
                items: gamingCart.map(item => ({
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    qty: item.qty,
                    image: item.image,
                    universe: item.universe
                })),
                subtotal,
                shipping,
                taxes,
                total,
                status: 'pending',
                date: new Date().toISOString()
            });

            // Décrémentation du stock pour le Gaming
            const batch = writeBatch(db);
            gamingCart.forEach(item => {
                const productRef = doc(db, 'products', item.id);
                batch.update(productRef, {
                    stock: increment(-item.qty)
                });
            });
            await batch.commit();
            
            const orderData = {
                orderId: orderRef.id,
                customer: form,
                items: gamingCart.map(item => ({
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    qty: item.qty,
                    image: item.image,
                    universe: item.universe
                })),
                subtotal,
                shipping,
                taxes,
                total,
                status: 'pending',
                date: new Date().toISOString()
            };
            
            sessionStorage.setItem('lastOrder', JSON.stringify(orderData));
            gamingCart.forEach(item => clearCart()); // simplified clearing
            navigate('/order-success');
        } catch (error) {
            console.error("Erreur de déploiement:", error);
            setIsSubmitting(false);
        }
    };

    if (gamingCart.length === 0) {
        return (
            <div className="gaming-checkout-page empty">
                <nav className="gaming-hud-header">
                    <div className="header-logo" onClick={() => navigate('/')}>
                        PORTAL <span className="cyber-text">GAMING</span>
                    </div>
                    <ul className="hud-nav-links">
                        <li onClick={() => navigate('/category/gaming/tous')}>HUB PRINCIPAL</li>
                        <li onClick={() => navigate('/category/gaming/orders')}>MISSIONS (COMMANDES)</li>
                    </ul>
                </nav>
                <div className="empty-deploy-state">
                    <Terminal size={64} className="cyber-icon large" />
                    <h2>AUCUNE UNITÉ SÉLECTIONNÉE</h2>
                    <p>Le module de déploiement est inactif. Veuillez sélectionner l'équipement dans le Hub.</p>
                    <button className="cyber-btn primary" onClick={() => navigate('/category/gaming/tous')}>
                        <ChevronLeft size={16} /> RETOUR AU HUB
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="gaming-checkout-page">
            <nav className="gaming-hud-header">
                <div className="header-logo" onClick={() => navigate('/')}>
                    PORTAL <span className="cyber-text">GAMING</span>
                </div>
                <div className="header-status">
                    <div className="status-dot"></div>
                    <span>DÉPLOIEMENT EN COURS</span>
                </div>
            </nav>

            <div className="cyber-checkout-container">
                {/* ── FORM PANEL ── */}
                <div className="cyber-checkout-form">
                    <button className="cyber-back-btn inline" onClick={() => navigate(-1)}>
                        <ChevronLeft size={16} /> ANNULER
                    </button>

                    <h1 className="deploy-title">STATION DE <span className="cyber-text">DÉPLOIEMENT</span></h1>

                    <form onSubmit={handleCheckout} className="cyber-form-grid">
                        <div className="cyber-form-section">
                            <h3 className="section-title-cyber"><Server size={16} /> IDENTIFIANT OPÉRATEUR</h3>
                            <div className="cyber-input-row">
                                <div className="cyber-input-group">
                                    <label>ID_PRÉNOM</label>
                                    <input name="firstName" value={form.firstName} onChange={handleChange} placeholder="John" />
                                    {errors.firstName && <span className="cyber-err">{errors.firstName}</span>}
                                </div>
                                <div className="cyber-input-group">
                                    <label>ID_NOM</label>
                                    <input name="lastName" value={form.lastName} onChange={handleChange} placeholder="117" />
                                    {errors.lastName && <span className="cyber-err">{errors.lastName}</span>}
                                </div>
                            </div>
                            <div className="cyber-input-group full">
                                <label>CANAL_COMM_EMAIL</label>
                                <input name="email" value={form.email} onChange={handleChange} placeholder="operator@hub.net" />
                                {errors.email && <span className="cyber-err">{errors.email}</span>}
                            </div>
                        </div>

                        <div className="cyber-form-section">
                            <h3 className="section-title-cyber"><MapPin size={16} /> COORDONNÉES D'EXTRACTION</h3>
                            <div className="cyber-input-group full">
                                <label>VECTEUR_ADRESSE</label>
                                <input name="address" value={form.address} onChange={handleChange} placeholder="Secteur 7G, Niveau 4" />
                                {errors.address && <span className="cyber-err">{errors.address}</span>}
                            </div>
                            <div className="cyber-input-row">
                                <div className="cyber-input-group">
                                    <label>ZONE_VILLE</label>
                                    <input name="city" value={form.city} onChange={handleChange} placeholder="Neo-Paris" />
                                </div>
                                <div className="cyber-input-group">
                                    <label>CODE_SECTEUR</label>
                                    <input name="zip" value={form.zip} onChange={handleChange} placeholder="75000" />
                                </div>
                            </div>
                        </div>
                    </form>
                </div>

                {/* ── SUMMARY PANEL ── */}
                <div className="cyber-checkout-summary">
                    <div className="summary-box-cyber">
                        <h3 className="summary-title-cyber">MANIFESTE DE DÉPLOIEMENT</h3>
                        
                        <div className="cyber-cart-list">
                            {gamingCart.map(item => (
                                <div key={item.cartKey} className="cyber-cart-item">
                                    <div className="cyber-item-thumb">
                                        <img src={item.image} alt={item.name} />
                                        <span className="cyber-item-qty">{item.qty}</span>
                                    </div>
                                    <div className="cyber-item-info">
                                        <span className="cyber-item-name">{item.name}</span>
                                        <span className="cyber-item-price">{(item.price * item.qty).toLocaleString()} CR</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="cyber-summary-totals">
                            <div className="cyber-total-row">
                                <span>SOUS-SYSTÈMES</span>
                                <span>{subtotal.toLocaleString()} CR</span>
                            </div>
                            <div className="cyber-total-row">
                                <span>LOGISTIQUE</span>
                                <span>{shipping === 0 ? 'COMPRIS' : `${shipping.toLocaleString()} CR`}</span>
                            </div>
                            <div className="cyber-total-row">
                                <span>TAXES_RESEAU</span>
                                <span>{taxes.toLocaleString(undefined, { maximumFractionDigits: 0 })} CR</span>
                            </div>
                            
                            <div className="cyber-total-final">
                                <span>REQUIS_TOTAL</span>
                                <span className="cyber-grand-total">{total.toLocaleString(undefined, { maximumFractionDigits: 0 })} CR</span>
                            </div>
                        </div>

                        <button 
                            className="cyber-btn primary full-width" 
                            onClick={handleCheckout} 
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'TRANSMISSION...' : 'CONFIRMER LE DÉPLOIEMENT'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GamingCheckout;
