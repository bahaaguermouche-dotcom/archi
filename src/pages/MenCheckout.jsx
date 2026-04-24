import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, ChevronRight, Lock, ShieldCheck, Trash2, Plus, Minus, ArrowLeft, ArrowRight, CreditCard, Truck, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { db } from '../firebase/config';
import { collection, addDoc, serverTimestamp, writeBatch, doc, increment, getDoc } from 'firebase/firestore';
import './MenCheckout.css';

const MenCheckout = () => {
    const navigate = useNavigate();
    const { setTheme } = useTheme();
    const { cartItems: allItems, removeFromCart, updateQty, clearCart, cartSubtotal: allSubtotal } = useCart();
    const { user } = useAuth();

    const cartItems = allItems.filter(item => item.universe === 'men');
    const cartSubtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);

    const [checkoutStep, setCheckoutStep] = useState(1); // 1: Cart, 2: Info, 3: Review
    const [deliveryMethod, setDeliveryMethod] = useState('standard');
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        firstName: '', lastName: '', email: '',
        address: '', zip: '', city: ''
    });
    const [giftWrap, setGiftWrap] = useState(false);
    const [giftMessage, setGiftMessage] = useState('');
    const [errors, setErrors] = useState({});

    useEffect(() => {
        setTheme('fashion-men');
    }, [setTheme]);

    useEffect(() => {
        const fetchProfile = async () => {
            if (user) {
                try {
                    const userRef = doc(db, 'users', user.uid);
                    const snap = await getDoc(userRef);
                    if (snap.exists()) {
                        const data = snap.data();
                        setForm({
                            firstName: data.firstName || '',
                            lastName: data.lastName || '',
                            email: user.email || '',
                            address: data.address || '',
                            zip: data.zipCode || '',
                            city: data.city || ''
                        });
                    }
                } catch (err) { console.error(err); }
            }
        };
        fetchProfile();
    }, [user]);

    const shipping = deliveryMethod === 'express' ? 15 : 0;
    const taxes = cartSubtotal * 0.2;
    const total = cartSubtotal + shipping + taxes;

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
    };

    const validate = () => {
        const errs = {};
        if (!form.firstName) errs.firstName = 'Champ requis';
        if (!form.lastName) errs.lastName = 'Champ requis';
        if (!form.email || !form.email.includes('@')) errs.email = 'Email invalide';
        if (!form.address) errs.address = 'Champ requis';
        if (!form.zip) errs.zip = 'Champ requis';
        if (!form.city) errs.city = 'Champ requis';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleFinalSubmit = async () => {
        if (!validate()) { setCheckoutStep(2); return; }
        setLoading(true);
        try {
            const orderData = {
                customer: form,
                userId: user?.uid || null,
                items: cartItems,
                deliveryMethod,
                subtotal: cartSubtotal,
                shipping,
                taxes: parseFloat(taxes.toFixed(2)),
                total: parseFloat(total.toFixed(2)),
                status: 'EN_ATTENTE',
                universe: 'men',
                gift: { wrap: giftWrap, message: giftMessage },
                createdAt: serverTimestamp()
            };
            const docRef = await addDoc(collection(db, 'orders'), orderData);
            
            // Décrémentation du stock pour l'Homme
            const batch = writeBatch(db);
            cartItems.forEach(item => {
                const productRef = doc(db, 'products', item.id);
                batch.update(productRef, {
                    stock: increment(-item.qty)
                });
            });
            await batch.commit();

            sessionStorage.setItem('lastOrder', JSON.stringify({
                orderId: docRef.id,
                ...orderData,
                createdAt: new Date().toISOString()
            }));
            clearCart();
            navigate('/order-success');
        } catch (err) {
            console.error(err);
            alert('Une erreur est survenue.');
        } finally { setLoading(false); }
    };

    if (cartItems.length === 0 && checkoutStep === 1) {
        return (
            <div className="men-checkout-empty">
            <nav className="fashion-header dark">
                <div className="header-logo" onClick={() => navigate('/')}>
                    PORTAL <span>HOMME</span>
                </div>
                <ul className="header-nav-links">
                    <li onClick={() => navigate('/category/fashion-men/tous')}>SHOPPING</li>
                    <li onClick={() => navigate('/category/fashion-men/orders')}>COMMANDES</li>
                </ul>
                <div className="header-actions">
                    <button className="cart-trigger" onClick={() => setCheckoutStep(1)}>
                        <ShoppingBag size={20} />
                        {cartItems.length > 0 && <span className="cart-count">{cartItems.length}</span>}
                    </button>
                </div>
            </nav>
                <div className="empty-content">
                    <ShoppingBag size={80} className="gold-icon" />
                    <h2>VOTRE VESTIAIRE EST VIDE</h2>
                    <p>L'excellence n'attend pas. Découvrez nos dernières pièces couture.</p>
                    <button className="gold-btn-outline" onClick={() => navigate('/category/fashion-men/tous')}>
                        EXPLORER LE SHOPPING
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="men-checkout-page">
            {/* Global Premium Header */}
            <nav className="fashion-header dark">
                <div className="header-logo" onClick={() => navigate('/')}>
                    PORTAL <span>HOMME</span>
                </div>
                <ul className="header-nav-links">
                    <li onClick={() => navigate('/category/fashion-men/tous')}>SHOPPING</li>
                    <li onClick={() => navigate('/category/fashion-men/orders')}>COMMANDES</li>
                </ul>
                <div className="header-actions">
                    <button className="cart-trigger" onClick={() => setCheckoutStep(1)}>
                        <ShoppingBag size={20} />
                        {cartItems.length > 0 && <span className="cart-count">{cartItems.length}</span>}
                    </button>
                </div>
            </nav>

            <header className="men-checkout-nav">
                <div className="men-nav-left" onClick={() => navigate(-1)}>
                    <ArrowLeft size={18} /> <span>RETOUR</span>
                </div>
                <div className="men-nav-steps">
                    {['SÉLECTION', 'EXPÉDITION', 'CONFIRMATION'].map((s, i) => (
                        <div key={i} className={`men-step-item ${checkoutStep === i + 1 ? 'active' : ''} ${checkoutStep > i + 1 ? 'done' : ''}`}>
                            <span className="men-step-num">{i + 1}</span>
                            <span className="men-step-label">{s}</span>
                        </div>
                    ))}
                </div>
                <div className="men-nav-right">
                    <Lock size={16} /> <span>PAIEMENT SÉCURISÉ</span>
                </div>
            </header>

            <div className="men-checkout-grid">
                {/* ── LEFT: FORM / CART ── */}
                <div className="men-checkout-main">
                    <AnimatePresence mode="wait">
                        {checkoutStep === 1 && (
                            <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="men-cart-step">
                                <h1 className="men-step-title">VOTRE SÉLECTION</h1>
                                <div className="men-cart-list">
                                    {cartItems.map(item => (
                                        <div key={item.cartKey} className="men-cart-item">
                                            <div className="item-img"><img src={item.image} alt={item.name} /></div>
                                            <div className="item-info">
                                                <h3>{item.name}</h3>
                                                <span className="item-meta">{item.selectedSize} / {item.selectedColor?.name}</span>
                                                <div className="qty-picker">
                                                    <button onClick={() => updateQty(item.cartKey, item.qty - 1)}><Plus size={12} style={{transform: 'rotate(45deg)'}} /></button>
                                                    <span>{item.qty}</span>
                                                    <button onClick={() => updateQty(item.cartKey, item.qty + 1)}><Plus size={12} /></button>
                                                </div>
                                            </div>
                                            <div className="item-price">{(item.price * item.qty).toLocaleString()} €</div>
                                            <button className="remove-btn" onClick={() => removeFromCart(item.cartKey)}><Trash2 size={16} /></button>
                                        </div>
                                    ))}
                                </div>
                                <div className="men-step-actions">
                                    <button className="gold-btn-full" onClick={() => setCheckoutStep(2)}>
                                        CONTINUER VERS L'EXPÉDITION <ArrowRight size={18} />
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {checkoutStep === 2 && (
                            <motion.div key="step2" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="men-form-step">
                                <h1 className="men-step-title">COORDONNÉES DE LIVRAISON</h1>
                                <div className="men-form-grid">
                                    <div className="men-input-group">
                                        <label>PRÉNOM</label>
                                        <input name="firstName" value={form.firstName} onChange={handleChange} placeholder="Alexander" />
                                        {errors.firstName && <span className="err">{errors.firstName}</span>}
                                    </div>
                                    <div className="men-input-group">
                                        <label>NOM</label>
                                        <input name="lastName" value={form.lastName} onChange={handleChange} placeholder="McQueen" />
                                        {errors.lastName && <span className="err">{errors.lastName}</span>}
                                    </div>
                                    <div className="men-input-group full">
                                        <label>EMAIL</label>
                                        <input name="email" value={form.email} onChange={handleChange} placeholder="alexander@couture.com" />
                                        {errors.email && <span className="err">{errors.email}</span>}
                                    </div>
                                    <div className="men-input-group full">
                                        <label>ADRESSE RÉSIDENTIELLE</label>
                                        <input name="address" value={form.address} onChange={handleChange} placeholder="12 Savile Row" />
                                        {errors.address && <span className="err">{errors.address}</span>}
                                    </div>
                                    <div className="men-input-group">
                                        <label>CODE POSTAL</label>
                                        <input name="zip" value={form.zip} onChange={handleChange} placeholder="W1S 3PQ" />
                                        {errors.zip && <span className="err">{errors.zip}</span>}
                                    </div>
                                    <div className="men-input-group">
                                        <label>VILLE</label>
                                        <input name="city" value={form.city} onChange={handleChange} placeholder="London" />
                                        {errors.city && <span className="err">{errors.city}</span>}
                                    </div>
                                </div>

                                <h2 className="sub-title">MODE DE RÉCEPTION</h2>
                                <div className="men-delivery-options">
                                    <div className={`men-opt ${deliveryMethod === 'standard' ? 'active' : ''}`} onClick={() => setDeliveryMethod('standard')}>
                                        <Truck size={20} />
                                        <div className="opt-text">
                                            <strong>LIVRAISON SIGNATURE</strong>
                                            <span>3-5 jours ouvrés • Offert</span>
                                        </div>
                                    </div>
                                    <div className={`men-opt ${deliveryMethod === 'express' ? 'active' : ''}`} onClick={() => setDeliveryMethod('express')}>
                                        <Truck size={20} />
                                        <div className="opt-text">
                                            <strong>LIVRAISON PRIORITAIRE</strong>
                                            <span>24h-48h • 15 €</span>
                                        </div>
                                    </div>
                                </div>

                                <h2 className="sub-title">SÉLECTION DE L'ÉCRIN (OPTIONNEL)</h2>
                                <div className="gift-selection-area">
                                    <div 
                                        className={`gift-toggle ${giftWrap ? 'active' : ''}`}
                                        onClick={() => setGiftWrap(!giftWrap)}
                                    >
                                        <div className="toggle-info">
                                            <strong>ÉCRIN CADEAU PORTAL</strong>
                                            <span>Présentation signature dans un coffret rigide noir mat • Offert</span>
                                        </div>
                                        <div className="toggle-switch">
                                            <div className="switch-knob"></div>
                                        </div>
                                    </div>
                                    
                                    <AnimatePresence>
                                        {giftWrap && (
                                            <motion.div 
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="gift-message-container"
                                            >
                                                <label>MESSAGE PERSONNALISÉ</label>
                                                <textarea 
                                                    placeholder="Écrivez votre message ici... (Max 200 caractères)"
                                                    value={giftMessage}
                                                    onChange={(e) => setGiftMessage(e.target.value)}
                                                    maxLength={200}
                                                />
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
 
                                <div className="men-step-actions">
                                    <button className="gold-btn-full" onClick={() => setCheckoutStep(3)}>
                                        VÉRIFIER LA COMMANDE <ArrowRight size={18} />
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {checkoutStep === 3 && (
                            <motion.div key="step3" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="men-review-step">
                                <h1 className="men-step-title">RÉCAPITULATIF FINAL</h1>
                                
                                <div className="men-review-block">
                                    <h3>LIVRAISON</h3>
                                    <p>{form.firstName} {form.lastName}<br/>{form.address}, {form.zip} {form.city}</p>
                                    <button className="men-edit-link" onClick={() => setCheckoutStep(2)}>Modifier</button>
                                </div>

                                <div className="men-review-block">
                                    <h3>PAIEMENT</h3>
                                    <div className="men-fake-card">
                                        <CreditCard size={20} />
                                        <span>Carte se terminant par **** 4242</span>
                                    </div>
                                </div>

                                {giftWrap && (
                                    <div className="men-review-block">
                                        <h3>OPTION CADEAU</h3>
                                        <p>Écrin signature Portal sélectionné.</p>
                                        {giftMessage && <p className="gift-review-msg">"{giftMessage}"</p>}
                                        <button className="men-edit-link" onClick={() => setCheckoutStep(2)}>Modifier</button>
                                    </div>
                                )}

                                <div className="men-step-actions">
                                    <button className="gold-btn-full final" onClick={handleFinalSubmit} disabled={loading}>
                                        {loading ? "TRAITEMENT EN COURS..." : "CONFIRMER ET PAYER"}
                                    </button>
                                </div>
                                <div className="men-trust-footer">
                                    <ShieldCheck size={14} /> <span>Transaction cryptée et assurée par Portal Protection.</span>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* ── RIGHT: SUMMARY BOX ── */}
                <aside className="men-checkout-summary-box">
                    <div className="men-summary-inner">
                        <h2 className="men-summary-title">RÉSUMÉ</h2>
                        <div className="men-summary-rows">
                            <div className="men-row"><span>SOUS-TOTAL</span><span>{cartSubtotal.toLocaleString()} €</span></div>
                            <div className="men-row"><span>LIVRAISON</span><span>{shipping === 0 ? 'OFFERTE' : `${shipping} €`}</span></div>
                            <div className="men-row"><span>TAXES (20%)</span><span>{taxes.toLocaleString(undefined, {minimumFractionDigits: 2})} €</span></div>
                        </div>
                        <div className="men-row-total">
                            <span>TOTAL</span>
                            <span className="men-total-val">{total.toLocaleString(undefined, {minimumFractionDigits: 2})} €</span>
                        </div>

                        <div className="mini-item-preview">
                            {cartItems.map(item => (
                                <div key={item.cartKey} className="mini-p">
                                    <img src={item.image} alt="" />
                                    <div className="mini-qty">{item.qty}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default MenCheckout;
