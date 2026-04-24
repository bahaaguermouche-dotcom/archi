import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, ArrowRight, Shirt, Footprints, Trophy, Briefcase, Layers, ShoppingBag } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';
import './FashionMen.css';

const FashionMen = () => {
    const navigate = useNavigate();
    const { setTheme } = useTheme();
    const { cartItems } = useCart();
    const menCartCount = cartItems.filter(i => i.universe === 'men').reduce((sum, i) => sum + i.qty, 0);

    useEffect(() => {
        setTheme('fashion-men');
    }, [setTheme]);

    const categories = [
        { 
            id: 'shirts', 
            name: 'Chemises', 
            icon: <Shirt size={32} />, 
            img: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=80&w=800',
            path: '/category/fashion-men/chemises',
            desc: 'Coton premium & Coupes ajustées'
        },
        { 
            id: 'trousers', 
            name: 'Pantalons', 
            icon: <Layers size={32} />, 
            img: 'https://images.unsplash.com/photo-1624371414361-e6e0ea2c6512?auto=format&fit=crop&q=80&w=800',
            path: '/category/fashion-men/pantalons',
            desc: 'Chinos, Laine & Denim Selvedge'
        },
        { 
            id: 'jackets', 
            name: 'Vestes', 
            icon: <Layers size={32} />, 
            img: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&q=80&w=800',
            path: '/category/fashion-men/vestes',
            desc: 'Bombardiers & Blazers structurés'
        },
        { 
            id: 'suits', 
            name: 'Costumes', 
            icon: <Briefcase size={32} />, 
            img: 'https://images.unsplash.com/photo-1594932224828-b4b059b02447?auto=format&fit=crop&q=80&w=800',
            path: '/category/fashion-men/costumes',
            desc: 'Tailleur Italien & Sur-mesure'
        },
        { 
            id: 'shoes', 
            name: 'Chaussures', 
            icon: <Footprints size={32} />, 
            img: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&q=80&w=800',
            path: '/category/fashion-men/chaussures',
            desc: 'Oxfords, Loafers & Sneakers'
        },
        { 
            id: 'sport', 
            name: 'Sport', 
            icon: <Trophy size={32} />, 
            img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&q=80&w=800',
            path: '/category/fashion-men/sport',
            desc: 'Performance & Style Athleisure'
        }
    ];

    return (
        <div className="fashion-men-page">
            {/* ── HEADER ── */}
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
                        {menCartCount > 0 && <span className="cart-count">{menCartCount}</span>}
                        <span>PANIER</span>
                    </button>
                </div>
            </nav>

            {/* ── HERO SECTION ── */}
            <header className="men-hero">
                <div className="hero-content">
                    <motion.span 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="hero-subtitle"
                    >
                        L'ÉLÉGANCE REDÉFINIE
                    </motion.span>
                    <motion.h1 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        MODE <span>HOMME</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                    >
                        Découvrez une sélection de pièces intemporelles conçues pour l'homme moderne. 
                        Qualité artisanale et coupes parfaites.
                    </motion.p>
                    <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="hero-cta"
                        onClick={() => document.getElementById('categories-grid').scrollIntoView({ behavior: 'smooth' })}
                    >
                        Explorer la Collection <ArrowRight size={20} />
                    </motion.button>
                </div>
                <div className="hero-visual">
                    <div className="visual-overlay"></div>
                    <img src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=2000" alt="Men Fashion Hero" />
                </div>
            </header>

            {/* ── CATEGORY GRID (BENTO) ── */}
            <section className="categories-section" id="categories-grid">
                <div className="section-header">
                    <h2>Nos Univers</h2>
                    <p>6 destinations pour parfaire votre garde-robe</p>
                </div>

                <div className="bento-grid">
                    {categories.map((cat, idx) => (
                        <motion.div 
                            key={cat.id}
                            className={`category-card card-${idx + 1}`}
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.1 }}
                            onClick={() => navigate(cat.path)}
                            whileHover={{ y: -10 }}
                        >
                            <div className="card-image">
                                <img src={cat.img} alt={cat.name} />
                                <div className="card-overlay"></div>
                            </div>
                            <div className="card-content">
                                <div className="cat-icon">{cat.icon}</div>
                                <h3>{cat.name}</h3>
                                <p>{cat.desc}</p>
                                <span className="explore-btn">
                                    Découvrir <ChevronRight size={16} />
                                </span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* ── PROMO BANNER ── */}
            <section className="men-promo">
                <div className="promo-box">
                    <div className="promo-text">
                        <h3>SUR-MESURE ITALIEN</h3>
                        <p>Prenez rendez-vous pour une expérience de personnalisation unique en boutique.</p>
                        <button className="promo-btn">PRENDRE RENDEZ-VOUS</button>
                    </div>
                </div>
            </section>

            {/* ── FOOTER ── */}
            <footer className="men-footer">
                <div className="footer-credits">
                    <p>© 2026 Portal Luxury · Men's Universe</p>
                    <div className="footer-links">
                        <span>LIVRAISON</span>
                        <span>RETOURS</span>
                        <span>CONTACT</span>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default FashionMen;
