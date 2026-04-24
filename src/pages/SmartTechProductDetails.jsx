import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../firebase/config';
import { doc, getDoc } from 'firebase/firestore';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronDown, ChevronUp, Search, ShoppingBag, User, Briefcase, Plus } from 'lucide-react';
import './SmartTechProductDetails.css';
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

const SmartTechProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // Tech Specific State
    const [selectedColor, setSelectedColor] = useState('#1D1D1F');
    const [selectedCapacity, setSelectedCapacity] = useState('256 Go');
    const [expandedDetail, setExpandedDetail] = useState(null);
    const [activeImage, setActiveImage] = useState('');

    const colors = [
        { name: 'Titane noir', hex: '#1D1D1F' },
        { name: 'Titane naturel', hex: '#8F8E8C' },
        { name: 'Titane blanc', hex: '#F5F5F7' },
        { name: 'Titane bleu', hex: '#2C3542' }
    ];

    const capacities = [
        { size: '256 Go', priceMod: 0 },
        { size: '512 Go', priceMod: 250 },
        { size: '1 To', priceMod: 500 }
    ];

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const docRef = doc(db, 'products', id);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.id ? { id: docSnap.id, ...docSnap.data() } : docSnap.data();
                    setProduct(data);
                    const initialImg = data.images?.[0] || data.image || '';
                    setActiveImage(initialImg);
                }
            } catch (error) {
                console.error("Error loading tech product:", error);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchProduct();
        }
    }, [id]);

    const handleAddToCart = () => {
        if (!product) return;
        
        const priceOffset = capacities.find(c => c.size === selectedCapacity)?.priceMod || 0;
        const finalPrice = product.price + priceOffset;

        addToCart({
            ...product,
            price: finalPrice,
            selectedColor: colors.find(c => c.hex === selectedColor)?.name || selectedColor,
            selectedCapacity
        });
        
        navigate('/checkout/smart-tech');
    };

    const toggleDetail = (detail) => {
        setExpandedDetail(expandedDetail === detail ? null : detail);
    };

    if (loading) return <div className="tech-page" style={{ padding: '6rem 4%', textAlign: 'center' }}>Chargement des spécifications...</div>;
    if (!product) return <div className="tech-page" style={{ padding: '6rem 4%', textAlign: 'center' }}>Produit introuvable.</div>;

    const basePrice = product.price;
    const currentPrice = basePrice + (capacities.find(c => c.size === selectedCapacity)?.priceMod || 0);

    return (
        <div className="tech-product-page">
            {/* Standard Header */}
            <TechHeader />

            {/* Breadcrumb */}
            <div className="tech-breadcrumb" style={{ marginTop: '20px' }}>
                <Link to="/category/smart-tech/tous">Smart Tech</Link>
                <span className="separator">&gt;</span>
                <Link to={`/category/smart-tech/${product.subCategory || 'tous'}`} style={{ textTransform: 'capitalize' }}>
                    {product.subCategory?.replace('-', ' ')}
                </Link>
                <span className="separator">&gt;</span>
                <span style={{ color: 'var(--tech-text)' }}>{product.name}</span>
            </div>

            {/* Product Body */}
            <div className="tech-product-container">
                {/* Visuals */}
                <motion.div 
                    className="tech-gallery"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="tech-main-image">
                        <AnimatePresence mode="wait">
                            <motion.img 
                                key={activeImage}
                                src={activeImage.replace('via.placeholder.com', 'placehold.co') || 'https://placehold.co/800'} 
                                alt={product.name} 
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 1.02 }}
                                transition={{ duration: 0.4 }}
                            />
                        </AnimatePresence>
                    </div>

                    {/* Thumbnail Grid */}
                    {product.images?.length > 1 && (
                        <div className="tech-thumbnails">
                            {product.images.filter(img => img.trim() !== '').map((img, idx) => (
                                <motion.div 
                                    key={idx}
                                    className={`tech-thumb ${activeImage === img ? 'active' : ''}`}
                                    onClick={() => setActiveImage(img)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <img src={img.replace('via.placeholder.com', 'placehold.co')} alt={`${product.name} ${idx + 1}`} />
                                </motion.div>
                            ))}
                        </div>
                    )}
                </motion.div>

                {/* Info & Configurator */}
                <motion.div 
                    className="tech-info"
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="tech-badge-new">Nouveau</div>
                    <h1>{product.name}</h1>
                    <div className="tech-price">{currentPrice.toLocaleString()} €</div>

                    {/* Color Selector */}
                    <div className="tech-selector-title">
                        Couleur 
                        <span className="tech-color-title">
                            - {colors.find(c => c.hex === selectedColor)?.name}
                        </span>
                    </div>
                    <div className="tech-colors">
                        {colors.map(color => (
                            <div 
                                key={color.hex}
                                className={`tech-color-btn ${selectedColor === color.hex ? 'active' : ''}`}
                                style={{ backgroundColor: color.hex }}
                                onClick={() => setSelectedColor(color.hex)}
                                title={color.name}
                            ></div>
                        ))}
                    </div>

                    {/* Capacity Selector */}
                    {product.subCategory !== 'casques' && product.subCategory !== 'montres' && (
                        <>
                            <div className="tech-selector-title">Capacité</div>
                            <div className="tech-capacities">
                                {capacities.map(cap => (
                                    <button 
                                        key={cap.size}
                                        className={`tech-capacity-btn ${selectedCapacity === cap.size ? 'active' : ''}`}
                                        onClick={() => setSelectedCapacity(cap.size)}
                                    >
                                        <span>{cap.size}</span>
                                        <small>{cap.priceMod > 0 ? `+ ${cap.priceMod} €` : 'Inclus'}</small>
                                    </button>
                                ))}
                            </div>
                        </>
                    )}

                    <div className="tech-actions">
                        <div className="tech-delivery-info">
                            <Briefcase size={18} />
                            <span>Livraison gratuite demain. <span className="green">En stock.</span></span>
                        </div>
                        <button className="tech-purchase-btn" onClick={handleAddToCart}>
                            Ajouter au Sac
                        </button>
                    </div>

                    {/* Details Accordion */}
                    <div className="tech-details-section">
                        <div className="tech-detail-row" onClick={() => toggleDetail('features')}>
                            Visuel et Performances
                            {expandedDetail === 'features' ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </div>
                        <AnimatePresence>
                            {expandedDetail === 'features' && (
                                <motion.div 
                                    className="tech-detail-content"
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                >
                                    {product.description}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="tech-detail-row" onClick={() => toggleDetail('box')}>
                            Contenu du coffret
                            {expandedDetail === 'box' ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </div>
                        <AnimatePresence>
                            {expandedDetail === 'box' && (
                                <motion.div 
                                    className="tech-detail-content"
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                >
                                    - {product.name}<br/>
                                    - Câble de charge tressé haute vitesse<br/>
                                    - Documentation premium
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {(product.storage || product.expandable) && (
                            <>
                                <div className="tech-detail-row" onClick={() => toggleDetail('specs')}>
                                    Spécifications techniques
                                    {expandedDetail === 'specs' ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                </div>
                                <AnimatePresence>
                                    {expandedDetail === 'specs' && (
                                        <motion.div 
                                            className="tech-detail-content"
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                        >
                                            {product.storage && <div><strong>Stockage interne :</strong> {product.storage}</div>}
                                            {product.expandable && <div><strong>Extension :</strong> {product.expandable}</div>}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default SmartTechProductDetails;
