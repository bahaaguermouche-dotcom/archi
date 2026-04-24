import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
    User, Mail, MapPin, LogOut, Edit3, Share2, 
    ShoppingBag, Heart, Star, ChevronRight, 
    Zap, Clock, CreditCard, Shield, Bell, 
    CheckCircle, Settings, HelpCircle, ArrowRight, Camera
} from 'lucide-react';
import { auth, db } from '../firebase/config';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, collection, query, where, getDocs, limit, orderBy, setDoc } from 'firebase/firestore';
import './Profile.css';

const Profile = () => {
    const [user, setUser] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null);
    const [formData, setFormData] = useState({
        displayName: '',
        country: '',
        address: '',
        zipCode: '',
        city: '',
        bio: "Passionné de technologie et minimaliste digital. Explorateur de l'intersection entre gadgets haut de gamme et mode durable."
    });
    const [profileData, setProfileData] = useState({
        ordersCount: 42,
        wishlistCount: 128,
        points: 1450,
        tier: 'PLATINUM MEMBER'
    });
    const [showCountryList, setShowCountryList] = useState(false);

    const beautifulCountries = [
        { name: 'France', flag: '🇫🇷' },
        { name: 'Italie', flag: '🇮🇹' },
        { name: 'États-Unis', flag: '🇺🇸' },
        { name: 'Japon', flag: '🇯🇵' },
        { name: 'Suisse', flag: '🇨🇭' },
        { name: 'Grèce', flag: '🇬🇷' },
        { name: 'Maroc', flag: '🇲🇦' },
        { name: 'Espagne', flag: '🇪🇸' },
        { name: 'Canada', flag: '🇨🇦' },
        { name: 'Australie', flag: '🇦🇺' }
    ];
    const [recentOrders, setRecentOrders] = useState([
        { id: 1, name: 'Studio Headphones Pro', status: 'Delivered', date: 'Oct 12, 2023', price: 299.00, action: 'Reorder' },
        { id: 2, name: 'Minimalist Timepiece', status: 'Shipped', date: 'Oct 10, 2023', price: 150.00, action: 'Track' },
        { id: 3, name: 'Vintage Film Camera', status: 'In Progress', date: 'Oct 08, 2023', price: 89.00, action: 'Cancel' }
    ]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
                
                // Fetch user data from Firestore
                try {
                    const userRef = doc(db, 'users', currentUser.uid);
                    const userSnap = await getDoc(userRef);
                    
                    if (userSnap.exists()) {
                        const data = userSnap.data();
                        setFormData(prev => ({
                            ...prev,
                            displayName: data.displayName || currentUser.displayName || '',
                            country: data.country || '',
                            address: data.address || '',
                            zipCode: data.zipCode || '',
                            city: data.city || '',
                            bio: data.bio || prev.bio
                        }));
                    } else {
                        setFormData(prev => ({
                            ...prev,
                            displayName: currentUser.displayName || ''
                        }));
                    }

                    // Fetch real orders count (mocking for now but ready for real data)
                    const ordersRef = collection(db, 'orders');
                    const q = query(ordersRef, where('userId', '==', currentUser.uid));
                    const orderSnaps = await getDocs(q);
                    setProfileData(prev => ({ ...prev, ordersCount: orderSnaps.size || 0 }));

                } catch (err) {
                    console.error("Error fetching profile:", err);
                }
            } else {
                navigate('/login');
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, [navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);

        try {
            const userRef = doc(db, 'users', user.uid);
            await setDoc(userRef, {
                displayName: formData.displayName,
                country: formData.country,
                address: formData.address,
                zipCode: formData.zipCode,
                city: formData.city,
                bio: formData.bio,
                updatedAt: new Date().toISOString()
            }, { merge: true });

            setMessage({ type: 'success', text: 'Profil mis à jour !' });
            setTimeout(() => {
                setMessage(null);
                setIsEditing(false);
            }, 1500);
        } catch (err) {
            console.error("Error saving profile:", err);
            setMessage({ type: 'error', text: 'Erreur lors de la sauvegarde.' });
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = async () => {
        await signOut(auth);
        navigate('/');
    };

    if (loading) return <div className="profile-loading-overlay">ADAPTING PORTAL...</div>;

    return (
        <div className="profile-dashboard">
            <div className="profile-layout">
                
                {/* ── TOP SECTION: Hero + Stats ── */}
                <div className="profile-hero-section">
                    <div className="hero-main-card">
                        <div className="hero-user-info">
                            <div className="hero-avatar-container">
                                <div className="hero-avatar">
                                    {formData.displayName ? formData.displayName[0].toUpperCase() : (user.email ? user.email[0].toUpperCase() : 'U')}
                                </div>
                                <div className="avatar-status-badge">
                                    <CheckCircle size={14} fill="#ff3366" color="white" />
                                </div>
                            </div>
                            <div className="hero-text">
                                <div className="hero-name-row">
                                    <h1>{formData.displayName || 'Utilisateur Portal'}</h1>
                                    <span className="tier-badge">PLATINUM MEMBER</span>
                                </div>
                                <p className="hero-bio">{formData.bio}</p>
                                <div className="hero-actions">
                                    <button className="btn-edit-profile" onClick={() => setIsEditing(true)}>
                                        <Edit3 size={16} /> Edit Profile
                                    </button>
                                    <button className="btn-share-profile">
                                        <Share2 size={16} /> Share
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="stats-group">
                        <div className="stat-card orders">
                            <div className="stat-icon-box orange">
                                <ShoppingBag size={20} />
                            </div>
                            <div className="stat-value">{profileData.ordersCount}</div>
                            <div className="stat-label">Total Orders</div>
                        </div>
                        <div className="stat-card wishlist">
                            <div className="stat-icon-box navy">
                                <Heart size={20} />
                            </div>
                            <div className="stat-value">{profileData.wishlistCount}</div>
                            <div className="stat-label">Wishlist</div>
                        </div>
                        <div className="stat-card points full-width">
                            <div className="points-header">
                                <div className="points-icon-box">
                                    <Star size={16} />
                                </div>
                                <div className="points-text">
                                    <span className="points-value">{profileData.points.toLocaleString()} pts</span>
                                    <span className="points-sub">Next tier in 550 points</span>
                                </div>
                                <div className="points-toggle">
                                    <div className="toggle-switch"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── MAIN CONTENT GRID ── */}
                <div className="profile-main-grid">
                    
                    {/* Left Column: Recent History */}
                    <div className="grid-col-left">
                        <div className="section-card recent-history">
                            <div className="section-header">
                                <h2>Recent History</h2>
                                <button className="btn-view-all">View all <ArrowRight size={14} /></button>
                            </div>
                            <div className="history-list">
                                {recentOrders.map(order => (
                                    <div key={order.id} className="history-item">
                                        <div className="item-img-placeholder">
                                            {order.id === 1 && <Zap size={20} />}
                                            {order.id === 2 && <Clock size={20} />}
                                            {order.id === 3 && <Camera size={20} />}
                                        </div>
                                        <div className="item-details">
                                            <div className="item-name">{order.name}</div>
                                            <div className="item-meta">
                                                <span className={`status-pill ${order.status.toLowerCase().replace(' ', '-')}`}>
                                                    {order.status}
                                                </span>
                                                <span className="item-date">• {order.date}</span>
                                            </div>
                                        </div>
                                        <div className="item-actions">
                                            <div className="item-price">${order.price.toFixed(2)}</div>
                                            <button className="btn-item-action">{order.action}</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Widgets */}
                    <div className="grid-col-right">
                        <div className="widget-row">
                            <div className="widget-card top-wishlist">
                                <div className="widget-header">
                                    <h3>Top Wishlist</h3>
                                    <Heart size={16} fill="#ff3366" color="#ff3366" />
                                </div>
                                <div className="wishlist-featured">
                                    <img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=400&auto=format&fit=crop" alt="Featured" />
                                    <div className="stock-badge">Only 2 left!</div>
                                </div>
                                <div className="wishlist-info">
                                    <div className="wishlist-name">Velocity Running Shoes</div>
                                    <div className="wishlist-price">$120.00</div>
                                </div>
                            </div>

                            <div className="widget-card promos">
                                <span className="promo-tag">PREMIUM PLUS</span>
                                <h4>Unlock Free Express Shipping</h4>
                                <div className="promo-visual">
                                    <div className="monitor-outline">
                                        <div className="keyboard-dots"></div>
                                    </div>
                                </div>
                                <button className="btn-learn-more">Learn More</button>
                            </div>
                        </div>

                        <div className="widget-row secondary">
                            <div className="widget-card delivery">
                                <div className="widget-header">
                                    <MapPin size={16} className="text-muted" />
                                    <h3>Delivery Hub</h3>
                                </div>
                                <div className="delivery-info">
                                    <div className="delivery-city">{formData.country || 'Non défini'}</div>
                                    <div className="delivery-sub">{formData.address || 'Adresse primaire'}</div>
                                </div>
                                <div className="mini-map">
                                    <div className="map-dot"></div>
                                </div>
                            </div>

                            <div className="widget-card reviews">
                                <div className="widget-header">
                                    <h3>Reviews</h3>
                                    <span className="reviews-count">15</span>
                                </div>
                                <div className="review-preview">
                                    <div className="rating-stars">
                                        {[1,2,3,4,5].map(i => <Star key={i} size={10} fill="#FFD700" color="#FFD700" />)}
                                    </div>
                                    <p className="review-text">"Absolute game changer for my morning routine. High quality materials..."</p>
                                    <div className="sentiment-bar">
                                        <div className="sentiment-fill" style={{ width: '80%' }}></div>
                                    </div>
                                    <div className="sentiment-label">80% Positive</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── EDIT PROFILE MODAL ── */}
                <AnimatePresence>
                    {isEditing && (
                        <div className="edit-modal-overlay">
                            <motion.div 
                                className="edit-modal"
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            >
                                <div className="modal-header">
                                    <h2>Modifier le Profil</h2>
                                    <button className="close-modal" onClick={() => setIsEditing(false)}>×</button>
                                </div>

                                <div className="modal-content-scroll">
                                    {message && (
                                        <div className={`modal-message ${message.type}`}>
                                            {message.text}
                                        </div>
                                    )}

                                    <form onSubmit={handleSave} id="profile-edit-form" className="modal-form">
                                    <div className="input-field">
                                        <label>Nom complet</label>
                                        <input 
                                            type="text" 
                                            name="displayName" 
                                            value={formData.displayName} 
                                            onChange={handleChange}
                                            placeholder="Votre nom"
                                        />
                                    </div>

                                    <div className="input-field">
                                        <label>Bio</label>
                                        <textarea 
                                            name="bio" 
                                            value={formData.bio} 
                                            onChange={handleChange}
                                            rows="3"
                                        />
                                    </div>

                                    <div className="input-field country-picker">
                                        <label>Pays de résidence</label>
                                        <div className="custom-select-wrapper">
                                            <input 
                                                type="text" 
                                                value={formData.country} 
                                                onFocus={() => setShowCountryList(true)}
                                                placeholder="Sélectionnez un pays"
                                                readOnly
                                            />
                                            {showCountryList && (
                                                <div className="country-dropdown">
                                                    {beautifulCountries.map(c => (
                                                        <div 
                                                            key={c.name} 
                                                            className="country-item"
                                                            onClick={() => {
                                                                setFormData({...formData, country: c.name});
                                                                setShowCountryList(false);
                                                            }}
                                                        >
                                                            <span>{c.flag}</span> {c.name}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="input-field">
                                        <label>Adresse exacte</label>
                                        <input 
                                            type="text" 
                                            name="address" 
                                            value={formData.address} 
                                            onChange={handleChange}
                                            placeholder="Rue, Appt, Ville.."
                                        />
                                    </div>

                                    <div className="form-row">
                                        <div className="input-field">
                                            <label>Code Postal</label>
                                            <input 
                                                type="text" 
                                                name="zipCode" 
                                                value={formData.zipCode} 
                                                onChange={handleChange}
                                                placeholder="Ex: 75001"
                                            />
                                        </div>
                                        <div className="input-field">
                                            <label>Ville</label>
                                            <input 
                                                type="text" 
                                                name="city" 
                                                value={formData.city} 
                                                onChange={handleChange}
                                                placeholder="Ex: Paris"
                                            />
                                        </div>
                                    </div>
                                </form>
                            </div>

                                <div className="modal-actions">
                                    <button type="button" className="btn-cancel" onClick={() => setIsEditing(false)}>Annuler</button>
                                    <button type="submit" form="profile-edit-form" className="btn-save" disabled={saving}>
                                        {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* ── BOTTOM NAVIGATION (FIXED) ── */}
                <div className="profile-bottom-nav">
                    <div className="nav-links">
                        <button className="nav-link active">
                            <User size={18} /> Profile
                        </button>
                        <button className="nav-link">
                            <CreditCard size={18} /> Payments
                        </button>
                        <button className="nav-link">
                            <Shield size={18} /> Security
                        </button>
                        <button className="nav-link">
                            <Bell size={18} /> Alerts
                        </button>
                    </div>
                    <button className="nav-logout" onClick={handleLogout}>
                        <LogOut size={18} /> Logout
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Profile;
