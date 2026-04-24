import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Book, Feather, Music, Languages, Newspaper, Headphones, ShoppingBag, Search, Bookmark, ArrowRight } from 'lucide-react';
import './Culture.css';

const CultureHeader = () => {
    const navigate = useNavigate();
    return (
        <header className="cult-header">
            <div className="cult-logo" onClick={() => navigate('/category/culture')}>
                Portal <span style={{ fontWeight: 300, color: '#1A1A1A' }}>Culture</span>
            </div>
            <nav className="cult-nav">
                <button className="cult-nav-link" onClick={() => navigate('/category/culture')}>Bibliothèque</button>
                <button className="cult-nav-link" onClick={() => navigate('/category/culture/livres')}>Livres</button>
                <button className="cult-nav-link" onClick={() => navigate('/category/culture/musique')}>Musique</button>
                <button className="cult-nav-link" onClick={() => navigate('/category/culture/orders')}>Commandes</button>
            </nav>
            <div className="cult-header-actions">
                <button className="cult-icon-btn"><Search size={20} /></button>
                <button className="cult-icon-btn" onClick={() => navigate('/checkout/culture')}><ShoppingBag size={20} /></button>
            </div>
        </header>
    );
};

const Culture = () => {
    const navigate = useNavigate();

    const sections = [
        { id: 'livres', name: 'Littérature', icon: <Book size={24} />, desc: 'Classiques & Modernes' },
        { id: 'musique', name: 'Vinyles', icon: <Music size={24} />, desc: 'Sons Analogiques' },
        { id: 'papeterie', name: 'Papeterie', icon: <Feather size={24} />, desc: 'Écriture Fine' },
        { id: 'magazines', name: 'Revues', icon: <Newspaper size={24} />, desc: 'Culture & Design' }
    ];

    const fadeIn = {
        initial: { opacity: 0, y: 30 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
    };

    return (
        <div className="cult-page">
            <CultureHeader />

            {/* Hero Section */}
            <section className="cult-hero">
                <div className="cult-hero-content">
                    <motion.h1
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    >
                        L'âme des <br/>mots précieux.
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                    >
                        Une sélection curatée d'ouvrages rares, de vinyles intemporels et d'objets d'écriture pour les esprits curieux.
                    </motion.p>
                    <motion.div 
                        className="cult-btn-group"
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <button className="cult-btn cult-btn-primary" onClick={() => navigate('/category/culture/livres')}>
                            Explorer la collection
                        </button>
                        <button className="cult-btn cult-btn-outline">
                            Notre manifeste
                        </button>
                    </motion.div>
                </div>

                <motion.div 
                    className="cult-hero-image"
                    initial={{ opacity: 0, x: 50, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ duration: 1.2, delay: 0.3 }}
                >
                    <img src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&q=80&w=1000" alt="Library Background" />
                </motion.div>
            </section>

            {/* Category Grid */}
            <section className="cult-featured">
                <motion.h2 className="cult-section-title" {...fadeIn}>Curations du Mois</motion.h2>
                
                <div className="cult-bento">
                    <motion.div 
                        className="cult-bento-item large"
                        onClick={() => navigate('/category/culture/livres')}
                        {...fadeIn}
                    >
                        <h3>Le Temps Retrouvé</h3>
                        <p>Éditions limitées et couvertures tissées à la main.</p>
                        <img src="https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800" alt="Special Edition" className="cult-image-bg" />
                    </motion.div>

                    <motion.div 
                        className="cult-bento-item"
                        onClick={() => navigate('/category/culture/musique')}
                        {...fadeIn}
                        transition={{ ...fadeIn.transition, delay: 0.2 }}
                    >
                        <h3>Jazz Anthology</h3>
                        <p>Vinyles 180g remasterisés.</p>
                        <img src="https://images.unsplash.com/photo-1514525253344-9914f6b0d911?q=80&w=1200" alt="Jazz Anthology" className="cult-image-bg" />
                    </motion.div>

                    <motion.div 
                        className="cult-bento-item"
                        onClick={() => navigate('/category/culture/papeterie')}
                        {...fadeIn}
                        transition={{ ...fadeIn.transition, delay: 0.3 }}
                    >
                        <h3>Atelier d'Écriture</h3>
                        <p>Carnets de cuir et plumes d'exception.</p>
                        <img src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=800" alt="Writing" className="cult-image-bg" />
                    </motion.div>
                    
                    <motion.div 
                        className="cult-bento-item"
                        onClick={() => navigate('/category/culture/luxe')}
                        style={{ background: '#F4E8E9' }}
                        {...fadeIn}
                        transition={{ ...fadeIn.transition, delay: 0.4 }}
                    >
                        <div style={{ color: '#8C2F39' }}>
                            <h3 style={{ color: '#8C2F39' }}>Art & Luxe</h3>
                            <p style={{ color: '#8C2F39', opacity: 0.7 }}>Catalogues d'exposition exclusifs.</p>
                        </div>
                        <img src="https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=1200" alt="Art" className="cult-image-bg" style={{ opacity: 0.3 }} />
                    </motion.div>

                    <motion.div 
                        className="cult-bento-item"
                        style={{ gridColumn: 'span 2', background: '#E5E1D8' }}
                        {...fadeIn}
                        transition={{ ...fadeIn.transition, delay: 0.5 }}
                    >
                        <h3>Journal de Culture</h3>
                        <p>Réflexions hebdomadaires sur le design et la philosophie.</p>
                        <ArrowRight size={24} style={{ marginTop: '1rem', color: '#1A1A1A' }} />
                    </motion.div>
                </div>
            </section>
        </div>
    );
};

export default Culture;
