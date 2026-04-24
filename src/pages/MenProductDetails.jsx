import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { ShoppingBag, ChevronDown, ArrowLeft, CheckCircle, Search, Info, Truck } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';
import { db } from '../firebase/config';
import { doc, getDoc } from 'firebase/firestore';
import './MenProductDetails.css';

const MenProductDetails = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const { setTheme } = useTheme();
    const { cartItems, addToCart } = useCart();
    const cartCount = cartItems.filter(i => i.universe === 'men').reduce((sum, i) => sum + i.qty, 0);
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [addedToast, setAddedToast] = useState(false);
    const [activeTab, setActiveTab] = useState('description');

    useEffect(() => {
        setTheme('fashion-men');
        const fetchProduct = async () => {
            try {
                const docRef = doc(db, 'products', id);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setProduct({ id: docSnap.id, ...docSnap.data() });
                }
            } catch (err) {
                console.error("Error fetching product:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id, setTheme]);

    const [selectedSize, setSelectedSize] = useState('');
    const [selectedColor, setSelectedColor] = useState(null);
    const [currentImage, setCurrentImage] = useState('');

    useEffect(() => {
        if (product) {
            setSelectedSize(product.sizes?.[0] || '');
            setSelectedColor(product.colors?.[0] || null);
            setCurrentImage(product.images?.[0] || '');
        }
    }, [product]);

    if (loading) return (
        <div className="men-product-loading">
            <motion.div 
                animate={{ rotate: 360 }} 
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="gold-spinner"
            />
            <span>CHARGEMENT DE L'ATELIER...</span>
        </div>
    );

    if (!product) return <div className="not-found">Produit introuvable</div>;

    const handleAddToCart = () => {
        addToCart(product, selectedSize, selectedColor);
        setAddedToast(true);
        setTimeout(() => setAddedToast(false), 3000);
    };

    return (
        <div className="men-details-page">
            {/* ── NAVIGATION ── */}
            <nav className="fashion-header dark">
                <div className="header-logo" onClick={() => navigate('/')}>
                    PORTAL <span>HOMME</span>
                </div>
                <ul className="header-nav-links">
                    <li className="active" onClick={() => navigate('/category/fashion-men/tous')}>SHOPPING</li>
                    <li onClick={() => navigate('/category/fashion-men/orders')}>COMMANDES</li>
                </ul>
                <div className="header-actions">
                    <button className="cart-trigger" onClick={() => navigate('/checkout')}>
                        <ShoppingBag size={20} />
                        {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
                    </button>
                </div>
            </nav>

            <div className="details-container">
                {/* ── LEFT: WORKSHOP GALLERY (60%) ── */}
                <div className="workshop-gallery">
                    <div className="main-stage">
                        <AnimatePresence mode="wait">
                            <motion.img 
                                key={currentImage}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 1.05 }}
                                transition={{ duration: 0.6 }}
                                src={currentImage} 
                                alt={product.name} 
                            />
                        </AnimatePresence>
                        <div className="stage-overlay"></div>
                    </div>
                    
                    <div className="thumbnail-track">
                        {product.images?.map((img, idx) => (
                            <div 
                                key={idx} 
                                className={`thumbnail-item ${currentImage === img ? 'active' : ''}`}
                                onClick={() => setCurrentImage(img)}
                            >
                                <img src={img} alt={`Angle ${idx + 1}`} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── RIGHT: INFO PANEL (40%) ── */}
                <div className="info-panel">
                    <div className="panel-header">
                        <button className="back-link" onClick={() => navigate(-1)}>
                            <ArrowLeft size={16} /> RETOUR
                        </button>
                        <span className="product-category">ÉDITION LIMITÉE</span>
                    </div>

                    <h1 className="product-name">{product.name}</h1>
                    <div className="product-price-row">
                        <span className="price">{product.price} €</span>
                        <span className="tax-inclusive">TVA incluse</span>
                    </div>

                    <div className="selection-area">
                        {/* TAILLES */}
                        <div className="sel-group">
                            <div className="sel-label">
                                <span>TAILLE DISPONIBLE</span>
                                <button className="guide-link">GUIDE DES TAILLES</button>
                            </div>
                            <div className="size-grid">
                                {product.sizes?.map(size => (
                                    <button 
                                        key={size}
                                        className={`size-btn ${selectedSize === size ? 'active' : ''}`}
                                        onClick={() => setSelectedSize(size)}
                                    >
                                        {size}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* COULEURS */}
                        {product.colors && product.colors.length > 0 && (
                            <div className="sel-group">
                                <span className="sel-label">COLORIS : {selectedColor?.name}</span>
                                <div className="color-row">
                                    {product.colors.map((color, idx) => (
                                        <div 
                                            key={idx}
                                            className={`color-ring ${selectedColor?.hex === color.hex ? 'active' : ''}`}
                                            onClick={() => setSelectedColor(color)}
                                        >
                                            <div className="color-dot" style={{ backgroundColor: color.hex }}></div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* CTA PRINCIPAL */}
                    <div className="cta-section">
                        <button className="gold-add-btn" onClick={handleAddToCart}>
                            <ShoppingBag size={20} />
                            <span>AJOUTER AU PANIER</span>
                        </button>
                        <AnimatePresence>
                            {addedToast && (
                                <motion.div 
                                    className="added-confirmation"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                >
                                    <CheckCircle size={18} />
                                    <span>L'article a rejoint votre sélection.</span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* ACCORDEONS / TABS */}
                    <div className="info-tabs">
                        <div className="tab-triggers">
                            {['description', 'composition', 'livraison'].map(tab => (
                                <button 
                                    key={tab}
                                    className={`tab-trigger ${activeTab === tab ? 'active' : ''}`}
                                    onClick={() => setActiveTab(tab)}
                                >
                                    {tab.toUpperCase()}
                                </button>
                            ))}
                        </div>
                        <div className="tab-viewport">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="tab-content"
                            >
                                {activeTab === 'description' && (
                                    <p>{product.description || "Une pièce d'exception conçue pour l'homme moderne, alliant confort et élégance absolue."}</p>
                                )}
                                {activeTab === 'composition' && (
                                    <ul className="spec-list">
                                        <li><Info size={14} /> Tissus sélectionnés à Milan</li>
                                        <li><Info size={14} /> Finitions à la main</li>
                                        <li><Info size={14} /> Doublure thermique intelligente</li>
                                    </ul>
                                )}
                                {activeTab === 'livraison' && (
                                    <ul className="spec-list">
                                        <li><Truck size={14} /> Expédition sécurisée sous 48h</li>
                                        <li><Truck size={14} /> Assurance luxe incluse</li>
                                        <li><Truck size={14} /> Retour offert sous 30 jours</li>
                                    </ul>
                                )}
                            </motion.div>
                        </div>
                    </div>
                </div>
            </div>

            {/* SUGGESTIONS */}
            <section className="recommendations">
                <h2 className="rec-title">COMPLÉTEZ LE LOOK</h2>
                <div className="rec-grid">
                    {/* Placeholder for related products - could be dynamic later */}
                    {[1, 2, 3].map(i => (
                        <div key={i} className="rec-card">
                            <div className="rec-img"></div>
                            <div className="rec-info">
                                <h3>Accessoire de Luxe n°{i}</h3>
                                <span>240 €</span>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default MenProductDetails;
