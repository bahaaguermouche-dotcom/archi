import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { ChevronRight, Search, ShoppingCart } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useProducts } from '../hooks/useProducts';
import { useCart } from '../context/CartContext';
import './GamingCollection.css'; // Mêmes variables globales que Gaming.css + styles de liste

const subCategories = ["Tous", "Consoles", "Jeux", "Claviers", "Souris", "Chaises"];

const GamingCollection = () => {
    const navigate = useNavigate();
    const { sub: subParam } = useParams();
    const { setTheme } = useTheme();
    const { products: firebaseProducts, loading } = useProducts('gaming');
    const { cartItems } = useCart();
    
    // Count items just for gaming universe
    const gamingCartCount = cartItems.filter(i => i.universe === 'gaming').reduce((sum, i) => sum + i.qty, 0);
    
    const [searchTerm, setSearchTerm] = useState('');
    const [activeSubCat, setActiveSubCat] = useState('Tous');
    const [priceRange, setPriceRange] = useState(10000);
    const [sortOption, setSortOption] = useState('Nouveautés');
    const [isSortOpen, setIsSortOpen] = useState(false);
    
    // Fallback static products in case DB is empty for 'gaming' (to see design)
    const staticProducts = [
        { id: 'g1', name: 'Console S-Tier X1', subCategory: 'Consoles', price: 549, image: 'https://images.unsplash.com/photo-1665041982909-8a86864a1e49?q=80&w=870&auto=format&fit=crop', isNew: true },
        { id: 'g2', name: 'Clavier Méca CHRY_BLU', subCategory: 'Claviers', price: 189, image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', isNew: false },
        { id: 'g3', name: 'Souris Optique PRO-M73', subCategory: 'Souris', price: 120, image: 'https://laoufi.com/wp-content/uploads/2022/05/souris-pro-m73.jpg', isNew: true },
        { id: 'g4', name: 'Chaise Ergo Skell', subCategory: 'Chaises', price: 340, image: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', isNew: false },
        { id: 'g5', name: 'Orbital Strike: The Game', subCategory: 'Jeux', price: 69, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTDDYH4ruI1TS4FJm5aRF8CDG-_VAQeHgNtw&s', isNew: true }
    ];

    const productsToDisplay = firebaseProducts.length > 0 ? firebaseProducts : staticProducts;

    useEffect(() => {
        setTheme('gaming');
        window.scrollTo(0, 0);
    }, [setTheme]);

    // Format URL parameter to subCategory
    useEffect(() => {
        if (subParam) {
            const formatted = subParam.charAt(0).toUpperCase() + subParam.slice(1);
            if (subCategories.includes(formatted)) setActiveSubCat(formatted);
        }
    }, [subParam]);

    const categoryCounts = subCategories.reduce((acc, cat) => {
        if (cat === "Tous") {
            acc[cat] = productsToDisplay.length;
        } else {
            acc[cat] = productsToDisplay.filter(p => p.subCategory === cat).length;
        }
        return acc;
    }, {});

    const sortOptions = ['PRIX ↑', 'PRIX ↓', 'Nouveautés', 'Popularité'];

    const filteredProducts = productsToDisplay.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCat = activeSubCat === "Tous" || p.subCategory === activeSubCat;
        const matchesPrice = p.price <= priceRange;
        return matchesSearch && matchesCat && matchesPrice;
    }).sort((a, b) => {
        if (sortOption === 'PRIX ↑') return a.price - b.price;
        if (sortOption === 'PRIX ↓') return b.price - a.price;
        return 0; // fallback to default order
    });

    return (
        <div className="gaming-collection-page">
            {/* ── HUD HEADER ── */}
            <nav className="gaming-hud-header">
                <div className="header-logo" onClick={() => navigate('/')}>
                    PORTAL <span className="cyber-text">GAMING</span>
                </div>
                <ul className="hud-nav-links">
                    <li className="active" onClick={() => navigate('/category/gaming/tous')}>HUB PRINCIPAL</li>
                    <li onClick={() => navigate('/category/gaming/orders')}>MISSIONS (COMMANDES)</li>
                </ul>
                <div className="hud-actions">
                    <div className="cyber-cart-btn" onClick={() => navigate('/checkout')}>
                        <ShoppingCart size={20} />
                        {gamingCartCount > 0 && <span className="cyber-badge">{gamingCartCount}</span>}
                    </div>
                </div>
            </nav>

            <div className="cyber-breadcrumb">
                <span onClick={() => navigate('/')}>BASE</span> <ChevronRight size={14} /> 
                <span onClick={() => navigate('/category/gaming')}>SECTEUR_GAMING</span> <ChevronRight size={14} /> 
                <span className="active">[{activeSubCat.toUpperCase()}]</span>
            </div>

            <header className="gaming-collection-header">
                <h1>{activeSubCat.toUpperCase()} <span className="glitch-text">DATA_STREAM</span></h1>
                <p>Analyse de la base de données. Équipement disponible autorisé.</p>
            </header>

            <div className="gaming-container">
                {/* ── SIDEBAR PANEL ── */}
                <aside className="gaming-sidebar">
                    <div className="cyber-filter-group">
                        <h3>MODULE: CATÉGORIES</h3>
                        <ul className="cyber-filter-list">
                            {subCategories.map(cat => (
                                <li 
                                    key={cat} 
                                    className={activeSubCat === cat ? 'active' : ''}
                                    onClick={() => setActiveSubCat(cat)}
                                >
                                    <span>{cat}</span> <span className="count">[{categoryCounts[cat] || 0}]</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="cyber-filter-group">
                        <h3>MODULE: CRÉDITS (MAX)</h3>
                        <input 
                            type="range" min="0" max="5000" step="50"
                            value={priceRange} onChange={(e) => setPriceRange(e.target.value)}
                            className="cyber-slider"
                        />
                        <div className="cyber-price-labels">
                            <span>0 CR</span> <span>{priceRange} CR</span>
                        </div>
                    </div>

                    <div className="cyber-filter-group">
                        <h3>MODULE: SCANNER</h3>
                        <div className="cyber-search">
                            <Search size={16} className="cyber-icon" />
                            <input 
                                type="text" placeholder="Entrez la requête..." 
                                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </aside>

                {/* ── MAIN CONTENT ── */}
                <main className="gaming-main">
                    <div className="cyber-toolbar">
                        <div className="cyber-results-count">{filteredProducts.length} UNITÉS DÉTECTÉES</div>
                        <div className="toolbar-actions">
                            <div className="sort-wrapper">
                                <div className="cyber-sort-by" onClick={() => setIsSortOpen(!isSortOpen)}>
                                    FILTRE: <span>{sortOption}</span>
                                </div>
                                {isSortOpen && (
                                    <div className="cyber-sort-dropdown">
                                        {sortOptions.map(opt => (
                                            <div key={opt} className="cyber-sort-item" onClick={() => { setSortOption(opt); setIsSortOpen(false); }}>
                                                {opt}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="cyber-loading">ÉTABLISSEMENT DE LA CONNEXION...</div>
                    ) : (
                        <div className="gaming-product-grid">
                            {filteredProducts.map((product) => (
                                <motion.div 
                                    key={product.id}
                                    className="cyber-product-card"
                                    whileHover={{ y: -5 }}
                                    onClick={() => navigate(`/product/${product.id}`)}
                                >
                                    <span className="cyber-sku">SKU: {product.id.substring(0,6).toUpperCase()}</span>
                                    {product.isNew && <span className="cyber-new-badge">PROTO</span>}
                                    
                                    <div className="cyber-product-img">
                                        <img src={product.images?.[0] || product.image} alt={product.name} />
                                    </div>
                                    
                                    <div className="cyber-product-info">
                                        <h4>{product.name}</h4>
                                        <p>{product.subCategory}</p>
                                        <span className="cyber-price">{product.price.toLocaleString()} CR</span>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default GamingCollection;
