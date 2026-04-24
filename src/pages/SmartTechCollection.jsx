import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../firebase/config';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingBag, User, ChevronRight } from 'lucide-react';
import './SmartTechCollection.css';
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

const subcategories = [
    { id: 'tous', name: 'Tous les produits' },
    { id: 'smartphones', name: 'Smartphones' },
    { id: 'ordinateurs-portables', name: 'Ordinateurs portables' },
    { id: 'ordinateurs-bureau', name: 'Ordinateurs de bureau' },
    { id: 'tablettes', name: 'Tablettes' },
    { id: 'montres', name: 'Montres connectées' },
    { id: 'casques', name: 'Casques audio' }
];

const subcategoryTitles = {
    'tous': 'Découvrez l\'excellence.',
    'smartphones': 'Le futur entre vos mains.',
    'ordinateurs-portables': 'La puissance sans compromis.',
    'ordinateurs-bureau': 'Repoussez les limites de votre bureau.',
    'tablettes': 'Votre créativité sans barrière.',
    'montres': 'Votre santé et votre style au poignet.',
    'casques': 'Une immersion sonore totale.'
};

const SmartTechCollection = () => {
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
                    q = query(productsRef, where("category", "==", "smart-tech"));
                } else {
                    // Map URL ID back to the name stored in Firestore
                    const subMap = {
                        'smartphones': 'Smartphones',
                        'ordinateurs-portables': 'Ordinateurs portables',
                        'ordinateurs-bureau': 'Ordinateurs de bureau',
                        'tablettes': 'Tablettes',
                        'montres': 'Montres connectées',
                        'casques': 'Casques audio'
                    };
                    const targetSub = subMap[currentSub] || currentSub;
                    q = query(productsRef, where("category", "==", "smart-tech"), where("subCategory", "==", targetSub));
                }
                
                const querySnapshot = await getDocs(q);
                let fetchedProducts = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                // Apply local sorting
                if (sortBy === 'price-asc') fetchedProducts.sort((a, b) => a.price - b.price);
                if (sortBy === 'price-desc') fetchedProducts.sort((a, b) => b.price - a.price);

                setProducts(fetchedProducts);
            } catch (error) {
                console.error("Error fetching Smart Tech products:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [currentSub, sortBy]);

    return (
        <div className="tech-collection-page">
            {/* Standard Tech Header */}
            <TechHeader />

            {/* Collection Header */}
            <div className="tech-collection-header">
                <motion.h1
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={currentSub}
                >
                    {subcategoryTitles[currentSub] || subcategoryTitles['tous']}
                </motion.h1>
                <motion.div 
                    className="tech-subnav"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    {subcategories.map(cat => (
                        <Link 
                            key={cat.id} 
                            to={`/category/smart-tech/${cat.id}`}
                            className={`tech-subnav-link ${currentSub === cat.id ? 'active' : ''}`}
                        >
                            {cat.name}
                        </Link>
                    ))}
                </motion.div>
            </div>

            {/* Controls */}
            <div className="tech-controls">
                <div className="tech-results-count">
                    {loading ? 'Chargement...' : `${products.length} résultat${products.length !== 1 ? 's' : ''}`}
                </div>
                <div className="tech-filters">
                    <select 
                        className="tech-filter-select"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                    >
                        <option value="newest">Nouveautés</option>
                        <option value="price-asc">Prix croissant</option>
                        <option value="price-desc">Prix décroissant</option>
                    </select>
                </div>
            </div>

            {/* Product Grid */}
            <div className="tech-grid">
                <AnimatePresence mode="popLayout">
                    {products.map((product, index) => (
                        <motion.div
                            key={product.id}
                            className="tech-product-card"
                            onClick={() => navigate(`/product/smart-tech/${product.id}`)}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.4, delay: index * 0.05 }}
                        >
                            <div className="tech-product-image-container">
                                <img 
                                    src={(product.images?.[0] || product.image || 'https://placehold.co/400').replace('via.placeholder.com', 'placehold.co')} 
                                    alt={product.name} 
                                />
                            </div>
                            <div className="tech-product-info">
                                <h3>{product.name}</h3>
                                <div className="tech-product-price">
                                    {product.price.toLocaleString()} €
                                </div>
                                <button className="tech-btn tech-btn-primary" style={{ fontSize: '0.9rem', padding: '0.6rem 1.5rem', marginBottom: '1.5rem' }}>
                                    Acheter
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {!loading && products.length === 0 && (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem 0', color: '#86868B' }}>
                        Aucun produit révolutionnaire trouvé dans cette catégorie pour le moment.
                    </div>
                )}
            </div>
        </div>
    );
};

export default SmartTechCollection;
