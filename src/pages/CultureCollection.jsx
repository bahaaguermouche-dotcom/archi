import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../firebase/config';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingBag, User, ChevronRight, ArrowLeft } from 'lucide-react';
import './CultureCollection.css';
import './Culture.css';

const CultHeader = () => {
    const navigate = useNavigate();
    return (
        <header className="cult-header">
            <div className="cult-logo" onClick={() => navigate('/category/culture')}>
                Culture <span style={{ fontWeight: 300 }}>& Savoir</span>
            </div>
            <nav className="cult-nav">
                <button className="cult-nav-link" onClick={() => navigate('/category/culture')}>Bibliothèque</button>
                <button className="cult-nav-link" onClick={() => navigate('/category/culture/tous')}>Catalogue</button>
                <button className="cult-nav-link" onClick={() => navigate('/orders')}>Commandes</button>
            </nav>
            <div className="cult-header-actions">
                <button className="cult-icon-btn" onClick={() => navigate('/checkout')}><ShoppingBag size={18} /></button>
            </div>
        </header>
    );
};

const subcategories = [
    { id: 'tous', name: 'Tout le Catalogue' },
    { id: 'livres', name: 'Livres & Littérature' },
    { id: 'musique', name: 'Musique & Vinyles' },
    { id: 'art', name: 'Beaux-Arts' },
    { id: 'luxe', name: 'Art & Luxe' },
    { id: 'cinema', name: 'Cinéma & DVD' }
];

const subcategoryTitles = {
    'tous': 'Explorez la Bibliothèque Universelle',
    'livres': 'L\'Odyssée de la Pensée',
    'musique': 'L\'Harmonie des Sphères',
    'art': 'L\'Expression de l\'Âme',
    'luxe': 'L\'Exception Culturelle',
    'cinema': 'Le Septième Art'
};

const CultureCollection = () => {
    const { sub } = useParams();
    const navigate = useNavigate();
    const currentSub = sub || 'tous';
    
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState('newest');

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const productsRef = collection(db, 'products');
                let q;
                
                if (currentSub === 'tous') {
                    q = query(productsRef, where("category", "==", "culture"));
                } else {
                    const subMap = {
                        'livres': 'Livres',
                        'musique': 'Musique',
                        'art': 'Art',
                        'luxe': 'Luxe',
                        'cinema': 'Cinéma'
                    };
                    const targetSub = subMap[currentSub] || currentSub;
                    q = query(productsRef, where("category", "==", "culture"), where("subCategory", "==", targetSub));
                }
                
                const querySnapshot = await getDocs(q);
                let fetchedProducts = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                if (sortBy === 'price-asc') fetchedProducts.sort((a, b) => a.price - b.price);
                if (sortBy === 'price-desc') fetchedProducts.sort((a, b) => b.price - a.price);

                setProducts(fetchedProducts);
            } catch (error) {
                console.error("Error fetching Culture products:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [currentSub, sortBy]);

    return (
        <div className="cult-collection-page">
            <CultHeader />

            <div className="cult-collection-header-section">
                <motion.div 
                    className="cult-breadcrumb"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    <span onClick={() => navigate('/category/culture')}>Culture</span>
                    <ChevronRight size={14} />
                    <span className="active">{currentSub}</span>
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={currentSub}
                    className="cult-collection-title"
                >
                    {subcategoryTitles[currentSub] || subcategoryTitles['tous']}
                </motion.h1>

                <motion.div 
                    className="cult-subnav-scroll"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    {subcategories.map(cat => (
                        <Link 
                            key={cat.id} 
                            to={`/category/culture/${cat.id}`}
                            className={`cult-subnav-item ${currentSub === cat.id ? 'active' : ''}`}
                        >
                            {cat.name}
                        </Link>
                    ))}
                </motion.div>
            </div>

            <div className="cult-main-content">
                <div className="cult-controls-bar">
                    <div className="cult-count">
                        {loading ? 'Consultation des archives...' : `${products.length} œuvre${products.length !== 1 ? 's' : ''} répertoriée${products.length !== 1 ? 's' : ''}`}
                    </div>
                    <div className="cult-sorting">
                        <select 
                            className="cult-select"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="newest">Dernières Acquisitions</option>
                            <option value="price-asc">Prix Croissant</option>
                            <option value="price-desc">Prix Décroissant</option>
                        </select>
                    </div>
                </div>

                <div className="cult-product-grid">
                    <AnimatePresence mode="popLayout">
                        {products.map((product, index) => (
                            <motion.div
                                key={product.id}
                                className="cult-card"
                                onClick={() => navigate(`/product/${product.id}`)}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.4, delay: index * 0.05 }}
                            >
                                <div className="cult-card-image">
                                    <img 
                                        src={(product.images?.[0] || product.image || 'https://images.unsplash.com/photo-1544648156-538845188201?q=80&w=800').replace('via.placeholder.com', 'placehold.co')} 
                                        alt={product.name} 
                                    />
                                    <div className="cult-card-overlay">
                                        <span>Consulter l'ouvrage</span>
                                    </div>
                                </div>
                                <div className="cult-card-info">
                                    <span className="cult-card-category">{product.subCategory}</span>
                                    <h3>{product.name}</h3>
                                    <div className="cult-card-footer">
                                        <span className="cult-card-price">{product.price.toLocaleString()} €</span>
                                        <button className="cult-add-btn">
                                            <ShoppingBag size={16} />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {!loading && products.length === 0 && (
                        <div className="cult-empty-state">
                            <p>Cette section de la bibliothèque est actuellement en cours d'inventaire.</p>
                            <button className="cult-btn-primary" onClick={() => navigate('/category/culture/tous')}>
                                Retour au Catalogue Principal
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <footer className="cult-collection-footer">
                <p>&copy; 2024 Culture & Savoir. Une collection Portal.</p>
            </footer>
        </div>
    );
};

export default CultureCollection;
