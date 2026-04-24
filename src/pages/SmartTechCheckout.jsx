import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { db } from '../firebase/config';
import { collection, addDoc, writeBatch, doc, increment } from 'firebase/firestore';
import { motion } from 'framer-motion';
import { Search, ShoppingBag, User } from 'lucide-react';
import './SmartTechCheckout.css';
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

const SmartTechCheckout = () => {
    const { cartItems, cartSubtotal, clearCart } = useCart();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        address: '',
        city: '',
        zipCode: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const orderData = {
                customer: {
                    firstName: formData.firstName || '',
                    lastName: formData.lastName || '',
                    email: formData.email || '',
                    address: formData.address || '',
                    city: formData.city || '',
                    zipCode: formData.zipCode || ''
                },
                items: cartItems.map(item => ({
                    id: item.id || 'unknown',
                    name: item.name || 'Produit sans nom',
                    price: item.price || 0,
                    qty: item.qty || item.quantity || 1,
                    color: item.selectedColor || null,
                    capacity: item.selectedCapacity || null,
                    image: item.image || null
                })),
                total: cartSubtotal || 0,
                status: 'pending',
                date: new Date().toISOString(),
                category: 'smart-tech'
            };

            const docRef = await addDoc(collection(db, 'orders'), orderData);
            
            // Décrémentation du stock pour la Tech
            const batch = writeBatch(db);
            cartItems.forEach(item => {
                const productRef = doc(db, 'products', item.id);
                batch.update(productRef, {
                    stock: increment(-(item.qty || item.quantity || 1))
                });
            });
            await batch.commit();

            sessionStorage.setItem('lastOrder', JSON.stringify({ id: docRef.id, ...orderData }));
            clearCart();
            navigate('/order-success/smart-tech');
        } catch (error) {
            console.error("Payment failed", error);
            alert("Une erreur s'est produite lors du paiement sécurisé : " + (error.message || "Erreur inconnue"));
        } finally {
            setLoading(false);
        }
    };

    if (cartItems.length === 0) {
        return (
            <div className="tech-page">
                <TechHeader />
                <div style={{ padding: '8rem 4%', textAlign: 'center' }}>
                    <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Votre sac est vide.</h1>
                    <p style={{ color: '#86868b', marginBottom: '2rem' }}>Livraison gratuite et retours offerts sur toutes les commandes.</p>
                    <button className="tech-btn tech-btn-primary" onClick={() => navigate('/category/smart-tech/tous')}>
                        Continuer les achats
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="tech-checkout-page">
            <TechHeader />

            <motion.div 
                className="tech-checkout-container"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="tech-checkout-main">
                    <h1 className="tech-checkout-title">Paiement sécurisé.</h1>

                    <form onSubmit={handleSubmit} id="tech-checkout-form">
                        <section className="tech-checkout-section">
                            <h2>1. Où souhaitez-vous être livré ?</h2>
                            <div className="tech-form-group">
                                <input className="tech-input" type="text" name="firstName" placeholder="Prénom" value={formData.firstName} onChange={handleChange} required />
                                <input className="tech-input" type="text" name="lastName" placeholder="Nom" value={formData.lastName} onChange={handleChange} required />
                            </div>
                            <div className="tech-form-group full">
                                <input className="tech-input" type="text" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
                            </div>
                            <div className="tech-form-group full">
                                <input className="tech-input" type="text" name="address" placeholder="Adresse" value={formData.address} onChange={handleChange} required />
                            </div>
                            <div className="tech-form-group">
                                <input className="tech-input" type="text" name="zipCode" placeholder="Code postal" value={formData.zipCode} onChange={handleChange} required />
                                <input className="tech-input" type="text" name="city" placeholder="Ville" value={formData.city} onChange={handleChange} required />
                            </div>
                        </section>
                    </form>
                </div>

                <div className="tech-checkout-sidebar">
                    <h2>Récapitulatif de la commande</h2>
                    
                    <div style={{ margin: '2rem 0' }}>
                        {cartItems.map((item, idx) => (
                            <div key={idx} className="tech-cart-item">
                                {item.image ? (
                                    <img src={item.image.replace('via.placeholder.com', 'placehold.co')} alt={item.name} className="tech-item-img" />
                                ) : (
                                    <div className="tech-item-img" style={{ background: '#f5f5f7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <ShoppingBag size={20} style={{ opacity: 0.2 }} />
                                    </div>
                                )}
                                <div className="tech-item-details">
                                    <div className="tech-item-name">{item.name || 'Produit'}</div>
                                    <div className="tech-item-config">
                                        {item.selectedCapacity} {item.selectedColor && `• ${item.selectedColor}`}
                                    </div>
                                    <div className="tech-item-price">{(item.price || 0).toLocaleString()} €</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="tech-totals-row">
                        <span>Sous-total</span>
                        <span>{(cartSubtotal || 0).toLocaleString()} €</span>
                    </div>
                    <div className="tech-totals-row">
                        <span>Livraison</span>
                        <span>Gratuite</span>
                    </div>
                    <div className="tech-totals-row grand-total">
                        <span>Total</span>
                        <span>{(cartSubtotal || 0).toLocaleString()} €</span>
                    </div>

                    <button 
                        type="submit" 
                        form="tech-checkout-form"
                        className="tech-submit-btn"
                        disabled={loading}
                    >
                        {loading ? 'Traitement...' : 'Payer'}
                    </button>
                    <p style={{ fontSize: '0.8rem', color: 'var(--tech-text-secondary)', textAlign: 'center', marginTop: '1rem' }}>
                        Toutes les transactions sont sécurisées et chiffrées selon les normes de l'industrie.
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default SmartTechCheckout;
