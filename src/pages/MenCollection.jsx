import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { ChevronRight, Grid, List, ChevronLeft, ChevronRight as ChevronRightIcon, Search, ShoppingBag } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useProducts } from '../hooks/useProducts';
import { useCart } from '../context/CartContext';
import './MenCollection.css';

const subCategories = ["Tous", "Chemises", "Pantalons", "Vestes", "Costumes", "Chaussures", "Sport"];

const MenCollection = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { sub: subParam } = useParams();
    const { setTheme } = useTheme();
    const { products: firebaseProducts, loading } = useProducts('fashion-men');
    const { cartItems, cartCount } = useCart();
    
    const menCartCount = cartItems.filter(i => i.universe === 'men').reduce((sum, i) => sum + i.qty, 0);
    
    const [searchTerm, setSearchTerm] = useState('');
    const [activeSubCat, setActiveSubCat] = useState('Tous');
    const [selectedSize, setSelectedSize] = useState(null);
    const [selectedColor, setSelectedColor] = useState(null);
    const [priceRange, setPriceRange] = useState(10000);
    const [sortOption, setSortOption] = useState('Nouveautés');
    const [viewType, setViewType] = useState('grid');
    const [isSortOpen, setIsSortOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const productsPerPage = 9;

    useEffect(() => {
        setTheme('fashion-men');
    }, [setTheme]);

    // Mapper le paramètre d'URL vers la sous-catégorie interne
    useEffect(() => {
        if (subParam) {
            const formatted = subParam.charAt(0).toUpperCase() + subParam.slice(1);
            if (subCategories.includes(formatted)) {
                setActiveSubCat(formatted);
            }
        }
    }, [subParam]);

    const categoryCounts = subCategories.reduce((acc, cat) => {
        if (cat === "Tous") {
            acc[cat] = firebaseProducts.length;
        } else {
            acc[cat] = firebaseProducts.filter(p => p.subCategory === cat).length;
        }
        return acc;
    }, {});

    const availableColors = Array.from(
        new Set(
            firebaseProducts
                .flatMap(p => p.colors || [])
                .map(c => JSON.stringify(c))
        )
    ).map(s => JSON.parse(s));

    const sortOptions = ['Nouveautés', 'Prix croissant', 'Prix décroissant'];

    const filteredProducts = firebaseProducts.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCat = activeSubCat === "Tous" || p.subCategory === activeSubCat;
        const matchesSize = !selectedSize || p.sizes?.includes(selectedSize);
        const matchesColor = !selectedColor || p.colors?.some(c => c.hex === selectedColor);
        const matchesPrice = p.price <= priceRange;
        return matchesSearch && matchesCat && matchesSize && matchesColor && matchesPrice;
    }).sort((a, b) => {
        if (sortOption === 'Prix croissant') return a.price - b.price;
        if (sortOption === 'Prix décroissant') return b.price - a.price;
        return 0;
    });

    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
    const currentProducts = filteredProducts.slice((currentPage - 1) * productsPerPage, currentPage * productsPerPage);

    return (
        <div className="men-collection-page">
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
                    </button>
                </div>
            </nav>

            <div className="breadcrumb">
                <span onClick={() => navigate('/')}>ACCUEIL</span> <ChevronRight size={14} /> 
                <span onClick={() => navigate('/category/fashion-men')}>MODE HOMME</span> <ChevronRight size={14} /> 
                <span className="active">{activeSubCat.toUpperCase()}</span>
            </div>

            <header className="collection-header">
                <h1>{activeSubCat} <span className="gold-text">Collection</span></h1>
                <p>Luxe, précision et élégance pour chaque occasion.</p>
            </header>

            <div className="collection-container">
                <aside className="collection-sidebar">
                    <div className="filter-group">
                        <h3>CATÉGORIES</h3>
                        <ul className="filter-list">
                            {subCategories.map(cat => (
                                <li 
                                    key={cat} 
                                    className={activeSubCat === cat ? 'active' : ''}
                                    onClick={() => setActiveSubCat(cat)}
                                >
                                    <span>{cat}</span> <span className="count">{categoryCounts[cat] || 0}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="filter-group">
                        <h3>PRIX MAX</h3>
                        <input 
                            type="range" min="0" max="10000" step="100"
                            value={priceRange} onChange={(e) => setPriceRange(e.target.value)}
                            className="price-slider"
                        />
                        <div className="price-labels">
                            <span>0€</span> <span>{priceRange}€</span>
                        </div>
                    </div>

                    <div className="filter-group">
                        <h3>RECHERCHE</h3>
                        <div className="sidebar-search">
                            <Search size={16} />
                            <input 
                                type="text" placeholder="Rechercher..." 
                                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </aside>

                <main className="collection-main">
                    <div className="toolbar">
                        <div className="results-count">{filteredProducts.length} articles</div>
                        <div className="toolbar-actions">
                            <div className="sort-wrapper">
                                <div className="sort-by" onClick={() => setIsSortOpen(!isSortOpen)}>
                                    Trier par : <span>{sortOption}</span>
                                </div>
                                {isSortOpen && (
                                    <div className="sort-dropdown">
                                        {sortOptions.map(opt => (
                                            <div key={opt} className="sort-item" onClick={() => { setSortOption(opt); setIsSortOpen(false); }}>
                                                {opt}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="products-grid-men">
                        {currentProducts.map((product) => (
                            <motion.div 
                                key={product.id}
                                className="product-card-men"
                                whileHover={{ y: -10 }}
                                onClick={() => navigate(`/product/${product.id}`)}
                            >
                                <div className="product-img">
                                    <img src={product.images?.[0] || product.image} alt={product.name} />
                                    {product.isNew && <span className="new-tag">NEW</span>}
                                </div>
                                <div className="product-info">
                                    <h4>{product.name}</h4>
                                    <p>{product.subCategory}</p>
                                    <span className="price">{product.price.toLocaleString()} €</span>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {loading && <div className="loading-grid">Synchronisation avec l'univers...</div>}
                </main>
            </div>
        </div>
    );
};

export default MenCollection;
