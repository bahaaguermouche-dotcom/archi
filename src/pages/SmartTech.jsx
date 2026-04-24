import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Smartphone, Laptop, Monitor, Tablet, Watch, Headphones, Search, ShoppingBag, User } from 'lucide-react';
import './SmartTech.css';

const SmartTech = () => {
    const navigate = useNavigate();

    const categories = [
        { name: 'Smartphones', path: 'smartphones', icon: <Smartphone size={24} /> },
        { name: 'Ordinateurs portables', path: 'ordinateurs-portables', icon: <Laptop size={24} /> },
        { name: 'Ordinateurs de bureau', path: 'ordinateurs-bureau', icon: <Monitor size={24} /> },
        { name: 'Tablettes', path: 'tablettes', icon: <Tablet size={24} /> },
        { name: 'Montres connectées', path: 'montres', icon: <Watch size={24} /> },
        { name: 'Casques audio', path: 'casques', icon: <Headphones size={24} /> }
    ];

    const fadeIn = {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
    };

    return (
        <div className="tech-page">
            {/* Header */}
            <header className="tech-header">
                <div className="tech-logo" onClick={() => navigate('/')}>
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

            {/* Category Bar */}
            <div className="tech-category-bar" style={{ marginTop: '60px' }}>
                {categories.map((cat, idx) => (
                    <motion.div 
                        key={idx} 
                        className="tech-cat-chip"
                        onClick={() => navigate(`/category/smart-tech/${cat.path}`)}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 0.7, y: 0 }}
                        transition={{ delay: idx * 0.05 + 0.5 }}
                    >
                        {cat.icon}
                        <span>{cat.name}</span>
                    </motion.div>
                ))}
            </div>

            {/* Hero Section */}
            <section className="tech-hero">
                <motion.h1 {...fadeIn}>
                    Le son à l'état pur.
                </motion.h1>
                <motion.p 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                >
                    Découvrez la nouvelle génération de casques à réduction de bruit active. 
                    Une immersion totale dans un design d'une légèreté absolue.
                </motion.p>
                <motion.div 
                    className="tech-btn-group"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                    <button className="tech-btn tech-btn-primary" onClick={() => navigate('/category/smart-tech/tous')}>
                        Acheter
                    </button>
                    <button className="tech-btn tech-btn-outline" onClick={() => navigate('/category/smart-tech/casques')}>
                        En savoir plus {'>'}
                    </button>
                </motion.div>

                <motion.div 
                    className="tech-hero-image"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                    <img src="/assets/smart-tech/hero.png" alt="Premium Headphones" />
                </motion.div>
            </section>

            {/* Bento Grid */}
            <section className="tech-bento-section">
                <h2 className="tech-section-title">Les dernières innovations.</h2>
                <div className="tech-bento-grid">
                    <div className="tech-bento-item full-width" onClick={() => navigate('/category/smart-tech/smartphones')}>
                        <div className="bento-content">
                            <h3>iPhone 15 Pro</h3>
                            <p>Titane. Si robuste, si léger, si Pro.</p>
                            <button className="tech-btn tech-btn-secondary">Acheter</button>
                        </div>
                        <img src="/assets/smart-tech/bento_phone.png" alt="iPhone" className="bento-image" />
                    </div>

                    <div className="tech-bento-item" onClick={() => navigate('/category/smart-tech/montres')}>
                        <div className="bento-content">
                            <h3>Apple Watch Series 9</h3>
                            <p>Brille par son intelligence.</p>
                        </div>
                        <img src="/assets/smart-tech/bento_watch.png" alt="Apple Watch" className="bento-image" style={{ width: '90%', bottom: '-10%' }} />
                    </div>

                    <div className="tech-bento-item" onClick={() => navigate('/category/smart-tech/tablettes')} style={{ backgroundColor: '#000', color: '#fff' }}>
                        <div className="bento-content">
                            <h3 style={{ color: '#fff' }}>iPad Pro</h3>
                            <p style={{ color: '#86868b' }}>Superpuissance par la puce M2.</p>
                        </div>
                        <img src="/assets/smart-tech/bento_tablet.png" alt="iPad Pro" className="bento-image" style={{ right: '-5%', bottom: '-5%' }} />
                    </div>
                </div>
            </section>
        </div>
    );
};

export default SmartTech;
