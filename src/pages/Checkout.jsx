import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Lock, ShieldCheck, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { collection, addDoc, serverTimestamp, query, where, getDocs, writeBatch, doc, increment } from 'firebase/firestore';
import { Tag, XCircle } from 'lucide-react';
import './Checkout.css';

const Checkout = () => {
    const navigate = useNavigate();
    const { cartItems: allItems, removeFromCart, updateQty, clearCart, cartSubtotal: allSubtotal } = useCart();
    const { user } = useAuth();

    const cartItems = allItems.filter(item => item.universe === 'women');
    const cartSubtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);

    const [deliveryMethod, setDeliveryMethod] = useState('standard');
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        firstName: '',
        lastName: '',
        email: '',
        address: '',
        zip: '',
        city: ''
    });

    const [promoCode, setPromoCode] = useState('');
    const [coupon, setCoupon] = useState(null);
    const [couponError, setCouponError] = useState('');
    const [isApplying, setIsApplying] = useState(false);

    React.useEffect(() => {
        const fetchUserProfile = async () => {
            if (user) {
                try {
                    const userRef = doc(db, 'users', user.uid);
                    const userSnap = await getDoc(userRef);
                    
                    if (userSnap.exists()) {
                        const data = userSnap.data();
                        const names = (data.displayName || user.displayName || '').split(' ');
                        setForm({
                            firstName: data.firstName || names[0] || '',
                            lastName: data.lastName || names.slice(1).join(' ') || '',
                            email: user.email || '',
                            address: data.address || '',
                            zip: data.zipCode || '',
                            city: data.city || ''
                        });
                    } else {
                        const names = (user.displayName || '').split(' ');
                        setForm(prev => ({
                            ...prev,
                            firstName: names[0] || '',
                            lastName: names.slice(1).join(' ') || '',
                            email: user.email || ''
                        }));
                    }
                } catch (err) {
                    console.error("Error fetching user profile for checkout:", err);
                }
            }
        };

        fetchUserProfile();
    }, [user]);
    const [errors, setErrors] = useState({});

    const shipping = deliveryMethod === 'express' ? 12 : 0;
    const taxes = cartSubtotal * 0.2;
    
    const discount = coupon 
        ? (coupon.type === 'percentage' ? (cartSubtotal * coupon.value / 100) : coupon.value)
        : 0;

    const total = cartSubtotal - discount + shipping + taxes;

    const handleApplyCoupon = async () => {
        if (!promoCode.trim()) return;
        setIsApplying(true);
        setCouponError('');
        try {
            const couponsRef = collection(db, 'coupons');
            const q = query(couponsRef, where('code', '==', promoCode.toUpperCase()), where('active', '==', true));
            const snapshot = await getDocs(q);
            
            if (snapshot.empty) {
                setCouponError('Code invalide ou expiré');
                setCoupon(null);
            } else {
                const data = snapshot.docs[0].data();
                if (cartSubtotal < (data.minAmount || 0)) {
                    setCouponError(`Minimum d'achat : ${data.minAmount}€`);
                    setCoupon(null);
                } else {
                    setCoupon(data);
                    setCouponError('');
                }
            }
        } catch (err) {
            console.error("Coupon error:", err);
            setCouponError('Erreur de vérification');
        } finally {
            setIsApplying(false);
        }
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
    };

    const validate = () => {
        const newErrors = {};
        if (!form.firstName.trim()) newErrors.firstName = 'Requis';
        if (!form.lastName.trim()) newErrors.lastName = 'Requis';
        if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Email invalide';
        if (!form.address.trim()) newErrors.address = 'Requis';
        if (!form.zip.trim()) newErrors.zip = 'Requis';
        if (!form.city.trim()) newErrors.city = 'Requis';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        if (cartItems.length === 0) return;

        setLoading(true);
        try {
            const orderData = {
                customer: {
                    firstName: form.firstName,
                    lastName: form.lastName,
                    email: form.email,
                    address: form.address,
                    zip: form.zip,
                    city: form.city
                },
                userId: user?.uid || null,
                userEmail: form.email.toLowerCase(),
                items: cartItems,
                deliveryMethod,
                subtotal: cartSubtotal,
                shipping,
                discount: parseFloat(discount.toFixed(2)),
                couponCode: coupon?.code || null,
                taxes: parseFloat(taxes.toFixed(2)),
                total: parseFloat(total.toFixed(2)),
                status: 'EN_ATTENTE',
                universe: 'women',
                createdAt: serverTimestamp()
            };

            const docRef = await addDoc(collection(db, 'orders'), orderData);

            // Décrémentation du stock
            const batch = writeBatch(db);
            cartItems.forEach(item => {
                const productRef = doc(db, 'products', item.id);
                batch.update(productRef, {
                    stock: increment(-item.qty)
                });
            });
            await batch.commit();

            // Stocker l'ID + email dans localStorage pour le suivi invité
            try {
                const stored = JSON.parse(localStorage.getItem('myOrderIds') || '[]');
                stored.unshift({ id: docRef.id, email: form.email.toLowerCase() });
                localStorage.setItem('myOrderIds', JSON.stringify(stored.slice(0, 20)));
            } catch {}

            // Données pour la page de succès
            sessionStorage.setItem('lastOrder', JSON.stringify({
                orderId: docRef.id,
                ...orderData,
                createdAt: new Date().toISOString()
            }));

            clearCart();
            navigate('/order-success');
        } catch (err) {
            console.error('Erreur commande:', err);
            alert('Une erreur est survenue. Veuillez réessayer.');
        } finally {
            setLoading(false);
        }
    };

    if (cartItems.length === 0) {
        return (
            <div className="checkout-page">
                <nav className="fashion-header">
                    <div className="header-logo" onClick={() => navigate('/')}>
                        PORTAL <span>FEMME</span>
                    </div>
                    <ul className="header-nav-links">
                        <li onClick={() => navigate('/category/fashion-women/dresses')}>SHOPPING</li>
                        <li onClick={() => navigate('/orders')}>COMMANDES</li>
                    </ul>
                    <div className="header-actions">
                        <button className="cart-trigger" onClick={() => navigate('/checkout')}>
                            <ShoppingBag size={20} />
                            {cartItems.length > 0 && <span className="cart-count">{cartItems.length}</span>}
                        </button>
                    </div>
                </nav>
                <div className="empty-cart">
                    <ShoppingBag size={64} className="empty-cart-icon" />
                    <h2>Votre panier est vide</h2>
                    <p>Découvrez notre collection et ajoutez des articles à votre panier.</p>
                    <button className="submit-btn" onClick={() => navigate('/category/fashion-women/dresses')}>
                        Découvrir la collection
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="checkout-page">
            <nav className="fashion-header">
                <div className="header-logo" onClick={() => navigate('/')}>
                    PORTAL <span>FEMME</span>
                </div>
                <ul className="header-nav-links">
                    <li onClick={() => navigate('/category/fashion-women/dresses')}>SHOPPING</li>
                    <li onClick={() => navigate('/orders')}>COMMANDES</li>
                </ul>
                <div className="header-actions">
                    <button className="cart-trigger" onClick={() => navigate('/checkout')}>
                        <ShoppingBag size={20} />
                        {cartItems.length > 0 && <span className="cart-count">{cartItems.length}</span>}
                    </button>
                </div>
            </nav>

            <div className="checkout-container">
                {/* Left: Form */}
                <main className="checkout-main">
                    <nav className="checkout-breadcrumb">
                        <span className="active">Panier</span>
                        <ChevronRight size={14} />
                        <span>Expédition</span>
                        <ChevronRight size={14} />
                        <span>Paiement</span>
                    </nav>

                    <header className="checkout-header">
                        <h1>Informations de livraison</h1>
                        {!user && (
                            <p>
                                Déjà client ?{' '}
                                <button className="text-link" onClick={() => navigate('/login')}>
                                    Se connecter
                                </button>
                            </p>
                        )}
                        {user && <p className="user-greeting">Bonjour, <strong>{user.email}</strong> 👋</p>}
                    </header>

                    <form className="checkout-form" onSubmit={handleSubmit} noValidate>
                        <div className="form-row">
                            <div className="form-group">
                                <label>PRÉNOM</label>
                                <input
                                    type="text"
                                    name="firstName"
                                    placeholder="Jean"
                                    value={form.firstName}
                                    onChange={handleChange}
                                    className={errors.firstName ? 'error' : ''}
                                />
                                {errors.firstName && <span className="field-error">{errors.firstName}</span>}
                            </div>
                            <div className="form-group">
                                <label>NOM</label>
                                <input
                                    type="text"
                                    name="lastName"
                                    placeholder="Dupont"
                                    value={form.lastName}
                                    onChange={handleChange}
                                    className={errors.lastName ? 'error' : ''}
                                />
                                {errors.lastName && <span className="field-error">{errors.lastName}</span>}
                            </div>
                        </div>

                        <div className="form-group">
                            <label>ADRESSE E-MAIL</label>
                            <input
                                type="email"
                                name="email"
                                placeholder="jean.dupont@exemple.com"
                                value={form.email}
                                onChange={handleChange}
                                className={errors.email ? 'error' : ''}
                            />
                            {errors.email && <span className="field-error">{errors.email}</span>}
                        </div>

                        <div className="form-group">
                            <label>ADRESSE</label>
                            <input
                                type="text"
                                name="address"
                                placeholder="15 Rue de la Paix"
                                value={form.address}
                                onChange={handleChange}
                                className={errors.address ? 'error' : ''}
                            />
                            {errors.address && <span className="field-error">{errors.address}</span>}
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>CODE POSTAL</label>
                                <input
                                    type="text"
                                    name="zip"
                                    placeholder="75002"
                                    value={form.zip}
                                    onChange={handleChange}
                                    className={errors.zip ? 'error' : ''}
                                />
                                {errors.zip && <span className="field-error">{errors.zip}</span>}
                            </div>
                            <div className="form-group">
                                <label>VILLE</label>
                                <input
                                    type="text"
                                    name="city"
                                    placeholder="Paris"
                                    value={form.city}
                                    onChange={handleChange}
                                    className={errors.city ? 'error' : ''}
                                />
                                {errors.city && <span className="field-error">{errors.city}</span>}
                            </div>
                        </div>

                        <section className="delivery-section">
                            <h2>Mode de livraison</h2>
                            <div className="delivery-options">
                                <div
                                    className={`delivery-opt ${deliveryMethod === 'standard' ? 'active' : ''}`}
                                    onClick={() => setDeliveryMethod('standard')}
                                >
                                    <div className="opt-check"><div className="check-inner"></div></div>
                                    <div className="opt-info">
                                        <span className="opt-title">Livraison Standard</span>
                                        <span className="opt-desc">3 à 5 jours ouvrés</span>
                                    </div>
                                    <span className="opt-price">Gratuit</span>
                                </div>

                                <div
                                    className={`delivery-opt ${deliveryMethod === 'express' ? 'active' : ''}`}
                                    onClick={() => setDeliveryMethod('express')}
                                >
                                    <div className="opt-check"><div className="check-inner"></div></div>
                                    <div className="opt-info">
                                        <span className="opt-title">Livraison Express</span>
                                        <span className="opt-desc">Livraison en 24h-48h</span>
                                    </div>
                                    <span className="opt-price">12,00 €</span>
                                </div>
                            </div>
                        </section>

                        <footer className="checkout-footer">
                            <button type="submit" className="submit-btn" disabled={loading}>
                                {loading
                                    ? 'Traitement en cours…'
                                    : <><span>Confirmer la commande</span> <ChevronRight size={18} /></>
                                }
                            </button>
                            <div className="trust-badges">
                                <span><Lock size={14} /> PAIEMENT 100% SÉCURISÉ</span>
                                <span><ShieldCheck size={14} /> GARANTIE AUTHENTICITÉ</span>
                            </div>
                        </footer>
                    </form>
                </main>

                {/* Right: Summary */}
                <aside className="checkout-summary">
                    <div className="summary-card">
                        <h3>Résumé de la commande</h3>

                        <div className="items-list">
                            {cartItems.map(item => (
                                <div key={item.cartKey} className="summary-item">
                                    <div className="item-img">
                                        <img src={item.image} alt={item.name} />
                                    </div>
                                    <div className="item-details">
                                        <span className="item-name">{item.name}</span>
                                        <span className="item-variant">
                                            {item.selectedSize} · {item.selectedColor?.name}
                                        </span>
                                        <div className="qty-controls">
                                            <button onClick={() => updateQty(item.cartKey, item.qty - 1)}>
                                                <Minus size={12} />
                                            </button>
                                            <span>{item.qty}</span>
                                            <button onClick={() => updateQty(item.cartKey, item.qty + 1)}>
                                                <Plus size={12} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="item-price-col">
                                        <span className="item-price">
                                            {(item.price * item.qty).toLocaleString('fr-FR')} €
                                        </span>
                                        <button
                                            className="remove-item"
                                            onClick={() => removeFromCart(item.cartKey)}
                                            title="Supprimer"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="promo-section">
                            <div className="promo-input">
                                <input 
                                    type="text" 
                                    placeholder="CODE PROMO" 
                                    value={promoCode}
                                    onChange={(e) => setPromoCode(e.target.value)}
                                    disabled={coupon || isApplying}
                                />
                                {coupon ? (
                                    <button className="remove-promo" onClick={() => { setCoupon(null); setPromoCode(''); }}>
                                        <XCircle size={18} />
                                    </button>
                                ) : (
                                    <button className="apply-btn" onClick={handleApplyCoupon} disabled={isApplying}>
                                        {isApplying ? '...' : 'APPLIQUER'}
                                    </button>
                                )}
                            </div>
                            {couponError && <p className="promo-error">{couponError}</p>}
                            {coupon && (
                                <div className="promo-success">
                                    <Tag size={14} />
                                    <span>Code {coupon.code} appliqué ! (-{coupon.type === 'percentage' ? `${coupon.value}%` : `${coupon.value}€`})</span>
                                </div>
                            )}
                        </div>

                        <div className="bill-details">
                            <div className="bill-row">
                                <span>Sous-total</span>
                                <span>{cartSubtotal.toLocaleString('fr-FR')} €</span>
                            </div>
                            {coupon && (
                                <div className="bill-row discount-row">
                                    <span>Réduction ({coupon.code})</span>
                                    <span>-{discount.toLocaleString('fr-FR')} €</span>
                                </div>
                            )}
                            <div className="bill-row">
                                <span>Expédition</span>
                                <span>{shipping === 0 ? 'Gratuit' : `${shipping},00 €`}</span>
                            </div>
                            <div className="bill-row">
                                <span>Taxes (20%)</span>
                                <span>{taxes.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €</span>
                            </div>
                        </div>

                        <div className="total-row">
                            <span>Total</span>
                            <span className="total-price">
                                {total.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
                            </span>
                        </div>

                        <div className="protection-card">
                            <div className="protection-icon"><ShieldCheck size={20} /></div>
                            <div className="protection-text">
                                <strong>Protection Client Luxe</strong>
                                <p>Retours offerts sous 30 jours et assurance transport incluse.</p>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default Checkout;
