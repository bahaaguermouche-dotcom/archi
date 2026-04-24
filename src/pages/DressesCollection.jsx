import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronRight, Grid, List, ChevronLeft, ChevronRight as ChevronRightIcon, Search } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useProducts } from '../hooks/useProducts';
import { useCart } from '../context/CartContext';
import './DressesCollection.css';

const subCategories = ["Tous", "Robes", "Chemisiers", "Pantalons", "Jupes", "Chaussures", "Sacs", "Vêtements de Sport"];

const DressesCollection = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { setTheme } = useTheme();
    const { products: firebaseProducts, loading } = useProducts('fashion-women');
    const { cartItems } = useCart();
    const womenCartCount = cartItems.filter(i => i.universe === 'women').reduce((sum, i) => sum + i.qty, 0);
    
    // Déterminer la sous-catégorie initiale via l'URL
    const queryParams = new URLSearchParams(location.search);
    const subParam = queryParams.get('sub');
    
    // États de filtrage
    const [searchTerm, setSearchTerm] = useState('');
    const [activeSubCat, setActiveSubCat] = useState(subParam || 'Tous');
    const [selectedSize, setSelectedSize] = useState(null);
    const [selectedColor, setSelectedColor] = useState(null);
    const [priceRange, setPriceRange] = useState(5000);
    const [sortOption, setSortOption] = useState('Nouveautés');
    const [viewType, setViewType] = useState('grid');
    const [isSortOpen, setIsSortOpen] = useState(false);
    
    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const productsPerPage = 9;

    // Réinitialiser la page quand les filtres changent
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, activeSubCat, selectedSize, selectedColor, priceRange, sortOption]);

    // Si on vient du menu supérieur (sans subParam), on montre "Tous"
    // Si on vient d'un clic spécifique, on n'affiche QUE les sous-catégories (pas "Tous")
    const showAllOption = !subParam;
    const displayedSubCats = showAllOption 
        ? subCategories 
        : subCategories.filter(cat => cat !== "Tous");

    useEffect(() => {
        setTheme('fashion-women');
    }, [setTheme]);

    // Calculer les compteurs réels par sous-catégorie
    const categoryCounts = subCategories.reduce((acc, cat) => {
        if (cat === "Tous") {
            acc[cat] = firebaseProducts.length;
        } else {
            acc[cat] = firebaseProducts.filter(p => p.subCategory === cat).length;
        }
        return acc;
    }, {});

    // Extraire les couleurs uniques présentes dans la catégorie Femmes
    const availableColors = Array.from(
        new Set(
            firebaseProducts
                .flatMap(p => p.colors || [])
                .map(c => JSON.stringify(c))
        )
    ).map(s => JSON.parse(s));

    const sortOptions = ['Nouveautés', 'Prix croissant', 'Prix décroissant', 'Mieux notés'];

    // LOGIQUE DE FILTRAGE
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
    const indexOfLastProduct = currentPage * productsPerPage;
    const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
    const currentDresses = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);

    const dresses = currentDresses;

    return (
        <div className="collection-page">
            {/* Header Premium */}
            <nav className="fashion-header">
                <ul className="header-nav-links">
                    <li onClick={() => navigate('/category/fashion-women/dresses')}>SHOPPING</li>
                    <li onClick={() => navigate('/checkout')} className="cart-link">
                        PANIER {womenCartCount > 0 && <span className="cart-count-badge">({womenCartCount})</span>}
                    </li>
                    <li onClick={() => navigate('/category/fashion-women/orders')}>COMMANDES</li>
                </ul>
            </nav>

            {/* Breadcrumb */}
            <div className="breadcrumb">
                <span>ACCUEIL</span> <ChevronRight size={14} /> <span>MODE FEMMES</span> <ChevronRight size={14} /> <span className="active">ROBES</span>
            </div>

            {/* Header Content */}
            <header className="collection-header">
                <h1 className="collection-title">Robes <span className="highlight">Collection</span></h1>
                <p className="collection-desc">
                    Explorez notre sélection de robes haute couture. Des silhouettes fluides aux coupes structurées, chaque pièce est conçue pour sublimer l'élégance naturelle.
                </p>
            </header>

            <div className="collection-container">
                {/* Sidebar */}
                <aside className="collection-sidebar">
                    <section className="filter-group">
                        <h3>CATÉGORIES</h3>
                        <ul className="filter-list">
                            {displayedSubCats.map(cat => (
                                <li 
                                    key={cat} 
                                    className={activeSubCat === cat ? 'active' : ''}
                                    onClick={() => setActiveSubCat(cat)}
                                >
                                    <span>{cat}</span> <span className="count">{categoryCounts[cat] || 0}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="filter-group">
                        <h3>TAILLE</h3>
                        <div className="size-selector">
                            {['XS', 'S', 'M', 'L', 'XL'].map(size => (
                                <button 
                                    key={size} 
                                    className={`size-btn ${selectedSize === size ? 'active' : ''}`}
                                    onClick={() => setSelectedSize(selectedSize === size ? null : size)}
                                >
                                    {size}
                                </button>
                            ))}
                        </div>
                    </section>

                    <section className="filter-group">
                        <h3>COULEUR</h3>
                        <div className="color-selector">
                            {availableColors.map((color, idx) => (
                                <div 
                                    key={idx} 
                                    className={`color-swatch-wrapper ${selectedColor === color.hex ? 'active' : ''}`}
                                    onClick={() => setSelectedColor(selectedColor === color.hex ? null : color.hex)}
                                    title={color.name}
                                >
                                    <div className="color-swatch" style={{ backgroundColor: color.hex }}></div>
                                </div>
                            ))}
                            {availableColors.length === 0 && <span className="no-data">Aucune couleur</span>}
                        </div>
                    </section>

                    <section className="filter-group">
                        <h3>PRIX MAX</h3>
                        <input 
                            type="range" 
                            min="0" 
                            max="5000" 
                            step="50"
                            value={priceRange} 
                            onChange={(e) => setPriceRange(e.target.value)}
                            className="price-slider"
                        />
                        <div className="price-labels">
                            <span>0 €</span>
                            <span>{priceRange} €</span>
                        </div>
                    </section>

                    <section className="filter-group search-filter">
                        <h3>RECHERCHE</h3>
                        <div className="sidebar-search">
                            <Search size={16} />
                            <input 
                                type="text" 
                                placeholder="Nom de l'article..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </section>
                </aside>

                {/* Main Content */}
                <main className="collection-main">
                    <div className="toolbar">
                        <div className="results-count">{filteredProducts.length} produits trouvés</div>
                        <div className="toolbar-actions">
                            <div className="sort-wrapper">
                                <div className="sort-by" onClick={() => setIsSortOpen(!isSortOpen)}>
                                    Trier par : <span>{sortOption}</span> <ChevronRight size={14} className={`chevron-sort ${isSortOpen ? 'open' : ''}`} />
                                </div>
                                {isSortOpen && (
                                    <div className="sort-dropdown">
                                        {sortOptions.map(opt => (
                                            <div 
                                                key={opt} 
                                                className={`sort-item ${sortOption === opt ? 'active' : ''}`}
                                                onClick={() => {
                                                    setSortOption(opt);
                                                    setIsSortOpen(false);
                                                }}
                                            >
                                                {opt}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className="view-toggle">
                                <Grid 
                                    size={20} 
                                    className={`view-icon ${viewType === 'grid' ? 'active' : ''}`} 
                                    onClick={() => setViewType('grid')}
                                />
                                <List 
                                    size={20} 
                                    className={`view-icon ${viewType === 'list' ? 'active' : ''}`} 
                                    onClick={() => setViewType('list')}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="products-grid-v2">
                        {dresses.map((dress) => (
                            <motion.div 
                                key={dress.id}
                                className="product-card-v2"
                                whileHover={{ y: -10 }}
                                transition={{ duration: 0.3 }}
                                onClick={() => navigate(`/product/${dress.id}`)}
                            >
                                <div className="product-img-wrapper">
                                    <img src={dress.images?.[0] || dress.image} alt={dress.name} />
                                    {dress.badge && <span className="new-badge">{dress.badge}</span>}
                                </div>
                                <div className="product-details">
                                    <h4>{dress.name}</h4>
                                    <p>{dress.category}</p>
                                    <span className="price">{dress.price} €</span>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Pagination Dynamique */}
                    {totalPages > 1 && (
                        <div className="pagination">
                            <button 
                                className="page-btn" 
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                            >
                                <ChevronLeft size={16} />
                            </button>
                            
                            {[...Array(totalPages)].map((_, i) => (
                                <button 
                                    key={i + 1} 
                                    className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                                    onClick={() => setCurrentPage(i + 1)}
                                >
                                    {i + 1}
                                </button>
                            ))}
                            
                            <button 
                                className="page-btn" 
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                            >
                                <ChevronRightIcon size={16} />
                            </button>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default DressesCollection;
