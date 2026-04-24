import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ShoppingCart, Activity } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useProducts } from '../hooks/useProducts';
import { useTheme } from '../context/ThemeContext';
import './GamingProductDetails.css';

const GamingProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { setTheme } = useTheme();
    const { products } = useProducts('gaming');
    const { addToCart, cartItems } = useCart();
    
    // Set theme on mount
    useEffect(() => {
        setTheme('gaming');
        window.scrollTo(0, 0);
    }, [setTheme]);

    const staticProducts = [
        { id: 'g1', name: 'Console S-Tier X1', category: 'gaming', subCategory: 'Consoles', price: 549, image: 'https://images.unsplash.com/photo-1665041982909-8a86864a1e49?q=80&w=870&auto=format&fit=crop', isNew: true },
        { id: 'g2', name: 'Clavier Méca CHRY_BLU', category: 'gaming', subCategory: 'Claviers', price: 189, image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', isNew: false },
        { id: 'g3', name: 'Souris Optique PRO-M73', category: 'gaming', subCategory: 'Souris', price: 120, image: 'https://laoufi.com/wp-content/uploads/2022/05/souris-pro-m73.jpg', isNew: true },
        { id: 'g4', name: 'Chaise Ergo Skell', category: 'gaming', subCategory: 'Chaises', price: 340, image: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', isNew: false },
        { id: 'g5', name: 'Orbital Strike: The Game', category: 'gaming', subCategory: 'Jeux', price: 69, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTDDYH4ruI1TS4FJm5aRF8CDG-_VAQeHgNtw&s', isNew: true }
    ];

    const sourceProducts = products.length > 0 ? products : staticProducts;
    const product = sourceProducts.find(p => p.id === id) || sourceProducts[0]; // fallback to first if not found

    const [activeTab, setActiveTab] = useState('specs');
    const [isAdded, setIsAdded] = useState(false);
    const [activeImage, setActiveImage] = useState(0);

    // Mettre à jour l'image active si le produit change
    useEffect(() => {
        setActiveImage(0);
    }, [id]);

    if (!product) return <div className="cyber-loading">RECHERCHE DE DONNÉES...</div>;

    const handleAddToCart = () => {
        addToCart(product, 'Standard', null, 1);
        setIsAdded(true);
        setTimeout(() => setIsAdded(false), 2000);
    };

    return (
        <div className="gaming-details-page">
            <nav className="gaming-hud-header">
                <div className="header-logo" onClick={() => navigate('/')}>
                    PORTAL <span className="cyber-text">GAMING</span>
                </div>
                <div className="hud-actions" style={{ marginLeft: 'auto' }}>
                    <div className="cyber-cart-btn" onClick={() => navigate('/checkout')}>
                        <ShoppingCart size={20} />
                        {cartItems.filter(i => i.universe === 'gaming').length > 0 && <span className="cyber-badge">{cartItems.filter(i => i.universe === 'gaming').length}</span>}
                    </div>
                </div>
            </nav>

            <div className="details-container-cyber">
                {/* ── WORKSHOP GALLERY (IMAGE) ── */}
                <div className="cyber-gallery">
                    <button className="cyber-back-btn" onClick={() => navigate(-1)}>
                        <ChevronLeft size={16} /> RETOUR AU HUB
                    </button>
                    
                    <div className="main-stage-cyber">
                        <img src={product.images?.[activeImage] || product.image} alt={product.name} />
                        <div className="stage-overlay"></div>
                        <div className="cyber-scan-line"></div>
                        <div className="cyber-crosshair tl"></div>
                        <div className="cyber-crosshair tr"></div>
                        <div className="cyber-crosshair bl"></div>
                        <div className="cyber-crosshair br"></div>
                    </div>

                    {/* Miniatures dynamiques */}
                    {product.images && product.images.length > 1 && (
                        <div className="cyber-thumbnails">
                            {product.images.map((img, idx) => (
                                <div 
                                    key={idx} 
                                    className={`cyber-thumb ${activeImage === idx ? 'active' : ''}`}
                                    onClick={() => setActiveImage(idx)}
                                >
                                    <img src={img} alt={`${product.name} - Vue ${idx + 1}`} />
                                    <div className="thumb-crosshair tl"></div>
                                    <div className="thumb-crosshair br"></div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* ── INFO PANEL (SPECS SHEET) ── */}
                <div className="info-panel-cyber">
                    <div className="panel-header">
                        <span className="product-category-cyber">TYPE: {product.subCategory.toUpperCase()}</span>
                        <span className="sku-cyber">ID: {product.id.substring(0,8).toUpperCase()}</span>
                    </div>

                    <h1 className="product-name-cyber">{product.name}</h1>
                    
                    <div className="product-price-row">
                        <span className="price-cyber">{product.price.toLocaleString()} CR</span>
                        <span className="tax-inclusive">VALEUR SYSTÈME</span>
                    </div>

                    <div className="cyber-actions">
                        <button 
                            className={`cyber-btn primary ${isAdded ? 'added' : ''}`} 
                            onClick={handleAddToCart}
                        >
                            {isAdded ? 'DÉPLOIEMENT EFFECTUÉ' : 'AJOUTER AU HUB'}
                        </button>
                    </div>

                    {/* ── TABS ── */}
                    <div className="info-tabs-cyber">
                        <div className="tab-triggers-cyber">
                            <span 
                                className={activeTab === 'specs' ? 'active' : ''} 
                                onClick={() => setActiveTab('specs')}
                            >
                                SPECS CLÉS
                            </span>
                            <span 
                                className={activeTab === 'compat' ? 'active' : ''} 
                                onClick={() => setActiveTab('compat')}
                            >
                                COMPATIBILITÉ
                            </span>
                        </div>
                        
                        <div className="tab-content-cyber">
                            {activeTab === 'specs' && (
                                <ul className="spec-list-cyber">
                                    <li>
                                        <div className="spec-label">PERFORMANCE BRUTE</div>
                                        <div className="progress-bar-container"><div className="progress-bar fill-95"></div></div>
                                    </li>
                                    <li>
                                        <div className="spec-label">RÉPONSE TACTILE</div>
                                        <div className="progress-bar-container"><div className="progress-bar fill-80"></div></div>
                                    </li>
                                    <li>
                                        <div className="spec-label">LATENCE RÉSEAU</div>
                                        <div className="progress-bar-container"><div className="progress-bar fill-99"></div></div>
                                    </li>
                                </ul>
                            )}
                            {activeTab === 'compat' && (
                                <p className="compat-text">
                                    <Activity size={16} /> SYSTÈME OPERATIONNEL OPTIMAL POUR TOUTES LES INFRASTRUCTURES DE NIVEAU 4 ET SUPÉRIEUR.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            
            {/* ── RECOMMENDED ── */}
            <div className="cyber-recommendations">
                <h3 className="rec-title-cyber">MODULES COMPATIBLES</h3>
                <div className="rec-grid-cyber">
                    {sourceProducts.filter(p => p.id !== product.id).slice(0, 4).map(rec => (
                        <div key={rec.id} className="rec-card-cyber" onClick={() => navigate(`/product/${rec.id}`)}>
                            <div className="rec-img-cyber">
                                <img src={rec.images?.[0] || rec.image} alt={rec.name} />
                            </div>
                            <div className="rec-info-cyber">
                                <h4>{rec.name}</h4>
                                <span>{rec.price} CR</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default GamingProductDetails;
