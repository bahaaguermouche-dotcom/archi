import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    LayoutDashboard, 
    Plus, 
    Search, 
    Filter, 
    Edit2, 
    Trash2, 
    ChevronRight, 
    Package, 
    Settings,
    Image as ImageIcon,
    Save,
    X,
    AlertCircle,
    ShoppingBag,
    Users,
    TrendingUp,
    Clock,
    DollarSign,
    BarChart3,
    Ticket
} from 'lucide-react';
import { 
    AreaChart, 
    Area, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer 
} from 'recharts';
import { db } from '../firebase/config';
import { collection, getDocs, addDoc, updateDoc, doc, deleteDoc, query, where } from 'firebase/firestore';
import './AdminDashboard.css';
const categories = [
    { 
        id: 'fashion-women', 
        name: 'Mode Femmes', 
        icon: '👗',
        subCats: ["Robes", "Chemisiers", "Pantalons", "Jupes", "Chaussures", "Sacs", "Vêtements de Sport"]
    },
    { 
        id: 'fashion-men', 
        name: 'Mode Hommes', 
        icon: '👔',
        subCats: ["Chemises", "Pantalons", "Vestes", "Chaussures", "Accessoires"]
    },
    { 
        id: 'gaming', 
        name: 'Jeux Vidéo', 
        icon: '🎮',
        subCats: ["Consoles", "Jeux PS5", "Jeux Xbox", "PC Gaming", "Accessoires"]
    },
    { 
        id: 'smart-tech', 
        name: 'Smart Tech', 
        icon: '⌚', 
        subCats: ["Smartphones", "Ordinateurs portables", "Ordinateurs de bureau", "Tablettes", "Montres connectées", "Casques audio"] 
    },
    { 
        id: 'culture', 
        name: 'Culture & Livres', 
        icon: '📚', 
        subCats: ["Littérature", "BD & Mangas", "Beaux Livres", "Musique", "Cinéma"] 
    },
    { id: 'kids', name: 'Enfants', icon: '🧸', subCats: ["Vêtements", "Jouets"] },
    { id: 'home-electronics', name: 'Électronique Maison', icon: '📺', subCats: ["TV", "Cuisine", "Sons"] }
];

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('inventory');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [isInventoryMenuOpen, setIsInventoryMenuOpen] = useState(false);
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [dbUsers, setDbUsers] = useState([]);
    
    // Stats pour le dashboard
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalOrders: 0,
        activeProducts: 0,
        lowStock: 0
    });
    const [coupons, setCoupons] = useState([]);
    const [isDemoMode, setIsDemoMode] = useState(false);
    const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
    
    // État pour le nouveau produit
    const initialFormState = {
        name: '',
        price: '',
        stock: '',
        description: '',
        images: ['', '', '', '', ''],
        colors: [],
        sizes: [],
        category: '',
        subCategory: '',
        storage: '',
        expandable: ''
    };

    const [formData, setFormData] = useState(initialFormState);

    const [newColor, setNewColor] = useState({ name: '', hex: '#ffffff' });
    const [newSize, setNewSize] = useState('');

    const [couponFormData, setCouponFormData] = useState({
        code: '',
        type: 'percentage',
        value: '',
        description: '',
        active: true,
        minAmount: ''
    });

    const standardSizes = ["XS", "S", "M", "L", "XL", "XXL"];

    // Verrouiller le défilement du corps quand un modal est ouvert
    useEffect(() => {
        if (isModalOpen || isCouponModalOpen || isOrderModalOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }
        return () => { document.body.style.overflow = 'auto'; };
    }, [isModalOpen, isCouponModalOpen, isOrderModalOpen]);

    // Charger les données au montage
    useEffect(() => {
        fetchGlobalStats();
        fetchCoupons();
    }, []);

    const fetchGlobalStats = async () => {
        try {
            const productsSnap = await getDocs(collection(db, "products"));
            const ordersSnap = await getDocs(collection(db, "orders"));
            const usersSnap = await getDocs(collection(db, "users"));
            
            const lowStockCount = productsSnap.docs.filter(doc => (doc.data().stock || 0) < 10).length;
            const revenue = ordersSnap.docs.reduce((acc, doc) => acc + (doc.data().total || 0), 0);

            setStats({
                totalRevenue: revenue,
                totalOrders: ordersSnap.size,
                activeProducts: productsSnap.size,
                lowStock: lowStockCount,
                totalUsers: usersSnap.size
            });
            
            setOrders(ordersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setDbUsers(usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setIsDemoMode(false);
        } catch (error) {
            console.error("Stats error (Switching to Demo Mode):", error);
            setIsDemoMode(true);
            setStats({
                totalRevenue: 12450,
                totalOrders: 42,
                activeProducts: 124,
                lowStock: 3,
                totalUsers: 12
            });
            setOrders([
                { id: 'DEMO_1', customerName: 'Marie Laurent', total: 1250, status: 'Completed', date: { seconds: Date.now()/1000 } },
                { id: 'DEMO_2', customerName: 'Jean Dupont', total: 890, status: 'Shipped', date: { seconds: Date.now()/1000 } },
                { id: 'DEMO_3', customerName: 'Sophie Martin', total: 125.50, status: 'Pending', date: { seconds: Date.now()/1000 } }
            ]);
        }
    };

    const processChartData = () => {
        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toLocaleDateString('fr-FR', { weekday: 'short' });
        }).reverse();

        const dailyRevenue = {};
        orders.forEach(order => {
            if (order.date) {
                const dateHeader = new Date(order.date.seconds * 1000).toLocaleDateString('fr-FR', { weekday: 'short' });
                dailyRevenue[dateHeader] = (dailyRevenue[dateHeader] || 0) + (order.total || 0);
            }
        });

        return last7Days.map(day => ({
            name: day,
            revenue: dailyRevenue[day] || 0
        }));
    };

    const fetchCoupons = async () => {
        try {
            const snap = await getDocs(collection(db, 'coupons'));
            setCoupons(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (err) {
            console.error("Error fetching coupons:", err);
        }
    };

    const handleAddCoupon = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = {
                ...couponFormData,
                code: couponFormData.code.toUpperCase().trim(),
                value: parseFloat(couponFormData.value),
                minAmount: parseFloat(couponFormData.minAmount || 0),
                createdAt: serverTimestamp()
            };
            await addDoc(collection(db, 'coupons'), data);
            setIsCouponModalOpen(false);
            setCouponFormData({ code: '', type: 'percentage', value: '', description: '', active: true, minAmount: '' });
            fetchCoupons();
        } catch (err) {
            console.error("Error adding coupon:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCoupon = async (id) => {
        if (!window.confirm('Supprimer ce coupon ?')) return;
        try {
            await deleteDoc(doc(db, 'coupons', id));
            fetchCoupons();
        } catch (err) {
            console.error("Error deleting coupon:", err);
        }
    };

    const handleUpdateOrderStatus = async (orderId, newStatus) => {
        try {
            await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
            if (selectedOrder && selectedOrder.id === orderId) {
                setSelectedOrder(prev => ({ ...prev, status: newStatus }));
            }
            fetchGlobalStats();
        } catch (err) {
            console.error("Error updating order status:", err);
        }
    };

    const fetchProducts = async () => {
        setLoading(true);
        try {
            let q = collection(db, "products");
            if (selectedCategory && selectedCategory !== 'all') {
                q = query(q, where("category", "==", selectedCategory));
            }
            const querySnapshot = await getDocs(q);
            const prods = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setProducts(prods);
        } catch (error) {
            console.error("Erreur lors de la récupération des produits:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const validImages = formData.images.filter(img => img.trim() !== '');
            const productData = {
                ...formData,
                images: validImages,
                category: selectedCategory,
                price: parseFloat(formData.price),
                stock: parseInt(formData.stock)
            };

            if (isEditing) {
                await updateDoc(doc(db, "products", editingId), productData);
            } else {
                await addDoc(collection(db, "products"), productData);
            }
            
            setIsModalOpen(false);
            fetchProducts();
            resetForm();
        } catch (error) {
            console.error("Erreur lors de la sauvegarde:", error);
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFormData(initialFormState);
        setIsEditing(false);
        setEditingId(null);
    };

    const handleEdit = (product) => {
        setFormData({
            ...product,
            colors: product.colors || [],
            sizes: product.sizes || [],
            images: [
                ...(product.images || []),
                ...Array(5 - (product.images?.length || 0)).fill('')
            ].slice(0, 5)
        });
        setEditingId(product.id);
        setIsEditing(true);
        setIsModalOpen(true);
    };

    const addColor = () => {
        if (newColor.name && !formData.colors.find(c => c.name === newColor.name)) {
            setFormData({ ...formData, colors: [...formData.colors, newColor] });
            setNewColor({ name: '', hex: '#ffffff' });
        }
    };

    const removeColor = (name) => {
        setFormData({ ...formData, colors: formData.colors.filter(c => c.name !== name) });
    };

    const addSize = () => {
        if (newSize && !formData.sizes.includes(newSize)) {
            setFormData({ ...formData, sizes: [...formData.sizes, newSize].sort() });
            setNewSize('');
        }
    };

    const toggleSize = (size) => {
        if (formData.sizes.includes(size)) {
            setFormData({ ...formData, sizes: formData.sizes.filter(s => s !== size) });
        } else {
            setFormData({ ...formData, sizes: [...formData.sizes, size] });
        }
    };

    const handleImageChange = (index, value) => {
        const newImages = [...formData.images];
        newImages[index] = value;
        setFormData({ ...formData, images: newImages });
    };

    return (
        <div className="admin-page">
            <nav className="admin-navbar">
                <div className="nav-brand">
                    <LayoutDashboard className="brand-icon" />
                    <span>ADMIN.PORTAL</span>
                </div>

                <div className="nav-links">
                    <button 
                        className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
                        onClick={() => { setActiveTab('dashboard'); setSelectedCategory('all'); }}
                    >
                        <TrendingUp size={18} />
                        Dashboard
                    </button>

                    <div 
                        className="nav-dropdown-container"
                    >
                        <button 
                            className={`nav-btn ${activeTab === 'inventory' ? 'active' : ''}`}
                            onClick={() => setIsInventoryMenuOpen(!isInventoryMenuOpen)}
                        >
                            <Package size={18} />
                            Inventaire
                        </button>
                        
                        <AnimatePresence>
                            {isInventoryMenuOpen && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="nav-dropdown"
                                >
                                    <button 
                                        className={selectedCategory === 'all' ? 'active' : ''}
                                        onClick={() => { setSelectedCategory('all'); setActiveTab('inventory'); setIsInventoryMenuOpen(false); }}
                                    >
                                        Tous les produits
                                    </button>
                                    <div className="dropdown-divider"></div>
                                    {categories.map(cat => (
                                        <button 
                                            key={cat.id}
                                            className={selectedCategory === cat.id ? 'active' : ''}
                                            onClick={() => { setSelectedCategory(cat.id); setActiveTab('inventory'); setIsInventoryMenuOpen(false); }}
                                        >
                                            <span className="cat-icon">{cat.icon}</span> {cat.name}
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <button 
                        className={`nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
                        onClick={() => { setActiveTab('orders'); setSelectedCategory('all'); }}
                    >
                        <ShoppingBag size={18} />
                        Commandes
                    </button>

                    <button 
                        className={`nav-btn ${activeTab === 'users' ? 'active' : ''}`}
                        onClick={() => { setActiveTab('users'); setSelectedCategory('all'); }}
                    >
                        <Users size={18} />
                        Clients
                    </button>

                    <button 
                        className={`nav-btn ${activeTab === 'coupons' ? 'active' : ''}`}
                        onClick={() => { setActiveTab('coupons'); setSelectedCategory('all'); }}
                    >
                        <Ticket size={18} />
                        Coupons
                    </button>
                </div>

                <div className="nav-user">
                    <div className="user-badge">
                        <div className="user-avatar">AD</div>
                        <span>Admin</span>
                    </div>
                    <button className="nav-icon-btn"><Settings size={18} /></button>
                    <button className="nav-icon-btn logout"><X size={18} /></button>
                </div>
            </nav>

            <main className="admin-main">
                {activeTab === 'dashboard' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="dashboard-view">
                        <header className="inventory-header">
                            <div className="header-titles">
                                <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
                                    <h1>Tableau de Bord</h1>
                                    {isDemoMode && <span className="status-pill active" style={{background: 'rgba(255, 51, 102, 0.1)', color: '#ff3366', fontSize: '0.6rem'}}>MODE APERÇU ACTIVÉ</span>}
                                </div>
                                <span>Aperçu de la performance globale</span>
                            </div>
                        </header>

                        <div className="dashboard-grid">
                            <div className="stat-card">
                                <div className="stat-icon-wrapper" style={{background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e'}}>
                                    <DollarSign size={24} />
                                </div>
                                <div className="stat-info">
                                    <span className="stat-label">Chiffre d'Affaires</span>
                                    <span className="stat-value">{stats.totalRevenue.toLocaleString()} €</span>
                                    <span className="stat-trend trend-up"><TrendingUp size={12} /> +12% ce mois</span>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon-wrapper" style={{background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6'}}>
                                    <ShoppingBag size={24} />
                                </div>
                                <div className="stat-info">
                                    <span className="stat-label">Commandes</span>
                                    <span className="stat-value">{stats.totalOrders}</span>
                                    <span className="stat-trend trend-up"><TrendingUp size={12} /> +5% ce mois</span>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon-wrapper" style={{background: 'rgba(168, 85, 247, 0.1)', color: '#a855f7'}}>
                                    <Package size={24} />
                                </div>
                                <div className="stat-info">
                                    <span className="stat-label">Produits Actifs</span>
                                    <span className="stat-value">{stats.activeProducts}</span>
                                    <span className="stat-trend">En ligne</span>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon-wrapper" style={{background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444'}}>
                                    <AlertCircle size={24} />
                                </div>
                                <div className="stat-info">
                                    <span className="stat-label">Alertes Stock</span>
                                    <span className="stat-value">{stats.lowStock}</span>
                                    <span className="stat-trend trend-down">Critique</span>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon-wrapper" style={{background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b'}}>
                                    <Users size={24} />
                                </div>
                                <div className="stat-info">
                                    <span className="stat-label">Clients Inscrits</span>
                                    <span className="stat-value">{stats.totalUsers || 0}</span>
                                    <span className="stat-trend">Base clients</span>
                                </div>
                            </div>
                        </div>

                        <div className="admin-row" style={{marginBottom: '2rem'}}>
                            <div className="admin-card" style={{flex: 2, padding: '1.5rem'}}>
                                <div className="card-header" style={{marginBottom: '1rem'}}>
                                    <h3>Performance des Ventes (7 Jours)</h3>
                                    <div className="stat-trend trend-up">Revenus réels</div>
                                </div>
                                <div style={{width: '100%', height: '300px'}}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={processChartData()}>
                                            <defs>
                                                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="var(--admin-accent)" stopOpacity={0.3}/>
                                                    <stop offset="95%" stopColor="var(--admin-accent)" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                                            <XAxis 
                                                dataKey="name" 
                                                stroke="#666" 
                                                fontSize={12} 
                                                tickLine={false} 
                                                axisLine={false} 
                                            />
                                            <YAxis 
                                                stroke="#666" 
                                                fontSize={12} 
                                                tickLine={false} 
                                                axisLine={false}
                                                tickFormatter={(value) => `${value} €`}
                                            />
                                            <Tooltip 
                                                contentStyle={{ 
                                                    background: '#1a1a1a', 
                                                    border: '1px solid #333',
                                                    borderRadius: '8px',
                                                    color: '#fff' 
                                                }} 
                                            />
                                            <Area 
                                                type="monotone" 
                                                dataKey="revenue" 
                                                stroke="var(--admin-accent)" 
                                                fillOpacity={1} 
                                                fill="url(#colorRev)" 
                                                strokeWidth={3}
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>

                        <div className="admin-row">
                            <div className="admin-card">
                                <div className="card-header">
                                    <h3>Dernières Commandes</h3>
                                    <button className="nav-link" onClick={() => setActiveTab('orders')}>Voir tout <ChevronRight size={16} /></button>
                                </div>
                                <table className="products-table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>CLIENT</th>
                                            <th>DATE</th>
                                            <th>TOTAL</th>
                                            <th>STATUT</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.slice(0, 5).map(order => (
                                            <tr key={order.id}>
                                                <td className="col-id">#{order.id.substring(0,8)}</td>
                                                <td>{order.customerName || 'Client Invitée'}</td>
                                                <td style={{color: '#666', fontSize: '0.8rem'}}>{order.date ? new Date(order.date.seconds * 1000).toLocaleDateString() : 'Aujourd\'hui'}</td>
                                                <td className="col-price">{order.total} €</td>
                                                <td><span className={`order-status status-${order.status?.toLowerCase() || 'pending'}`}>{order.status || 'En attente'}</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="admin-card">
                                <div className="card-header">
                                    <h3>Activité Récente</h3>
                                    <Clock size={18} color="#444" />
                                </div>
                                <div className="activity-list">
                                    <div className="activity-item">
                                        <div className="activity-dot"></div>
                                        <div className="activity-content">
                                            <p>Nouveau produit ajouté : "iPhone 15 Pro"</p>
                                            <span className="activity-time">Il y a 2 minutes</span>
                                        </div>
                                    </div>
                                    <div className="activity-item">
                                        <div className="activity-dot"></div>
                                        <div className="activity-content">
                                            <p>Commande #2394 complétée</p>
                                            <span className="activity-time">Il y a 14 minutes</span>
                                        </div>
                                    </div>
                                    <div className="activity-item" style={{opacity: 0.6}}>
                                        <div className="activity-dot"></div>
                                        <div className="activity-content">
                                            <p>Alerte stock : Sac Iconic (Rouge)</p>
                                            <span className="activity-time">Il y a 1 heure</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'inventory' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inventory-view">
                        <header className="inventory-header">
                            <div className="header-titles">
                                <h1>{categories.find(c => c.id === selectedCategory)?.name || 'Tous les Produits'}</h1>
                                <span>{products.length} articles en stock</span>
                            </div>
                            <div className="header-actions">
                                <div className="search-bar">
                                    <Search size={18} />
                                    <input 
                                        type="text" 
                                        placeholder="Rechercher par nom..." 
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <button className="add-btn" onClick={() => setIsModalOpen(true)}>
                                    <Plus size={18} /> AJOUTER UN PRODUIT
                                </button>
                            </div>
                        </header>

                        <div className="products-table-container">
                            <table className="products-table">
                                <thead>
                                    <tr>
                                        <th>PRODUIT</th>
                                        <th>ID</th>
                                        <th>PRIX</th>
                                        <th>STOCK</th>
                                        <th>VARIANTE(S)</th>
                                        <th>STATUT</th>
                                        <th>ACTIONS</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products
                                        .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
                                        .map(product => (
                                        <tr key={product.id}>
                                            <td className="col-product">
                                                <div className="p-img">
                                                    <img src={(product.images?.[0] || product.image || 'https://placehold.co/50').replace('via.placeholder.com', 'placehold.co')} alt="" />
                                                </div>
                                                <div className="p-info">
                                                    <strong>{product.name}</strong>
                                                    <span>{product.subCategory}</span>
                                                </div>
                                            </td>
                                            <td className="col-id">#{product.id.substring(0,6)}</td>
                                            <td className="col-price">{product.price} €</td>
                                            <td className="col-stock">
                                                <div className="stock-wrapper">
                                                    <span>{product.stock}</span>
                                                    <div className="stock-bar">
                                                        <div 
                                                            className={`stock-fill ${product.stock < 10 ? 'low' : ''}`} 
                                                            style={{ width: `${Math.min(product.stock, 100)}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="col-variants">
                                                <div className="mini-variants">
                                                    {product.colors && product.colors.length > 0 && (
                                                        <div className="table-colors">
                                                            {product.colors.slice(0, 3).map(c => (
                                                                <div 
                                                                    key={c.name} 
                                                                    className="c-dot" 
                                                                    style={{ backgroundColor: c.hex }} 
                                                                    title={c.name}
                                                                ></div>
                                                            ))}
                                                            {product.colors.length > 3 && <span>+{product.colors.length - 3}</span>}
                                                        </div>
                                                    )}
                                                    {product.sizes?.length > 0 && <span style={{fontSize: '0.7rem', color: '#666'}}>{product.sizes.length} Tailles</span>}
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`status-pill ${product.stock > 0 ? 'active' : 'empty'}`}>
                                                    {product.stock > 0 ? 'Disponible' : 'Rupture'}
                                                </span>
                                            </td>
                                            <td className="col-actions">
                                                <button className="icon-btn" onClick={() => handleEdit(product)}><Edit2 size={16} /></button>
                                                <button className="icon-btn delete" onClick={() => deleteDoc(doc(db, "products", product.id)).then(fetchProducts)}><Trash2 size={16} /></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {products.length === 0 && !loading && (
                                <div className="empty-state">
                                    <AlertCircle size={48} />
                                    <p>Aucun produit trouvé dans cette catégorie.</p>
                                    <button onClick={() => setIsModalOpen(true)}>Ajouter votre premier article</button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}

                {activeTab === 'orders' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="orders-view">
                         <header className="inventory-header">
                            <div className="header-titles">
                                <h1>Gestion des Commandes</h1>
                                <span>Suivi des transactions et livraisons</span>
                            </div>
                        </header>
                        <div className="products-table-container">
                            <table className="products-table">
                                <thead>
                                    <tr>
                                        <th>ID COMMANDE</th>
                                        <th>CLIENT</th>
                                        <th>DATE</th>
                                        <th>PRODUITS</th>
                                        <th>TOTAL</th>
                                        <th>STATUT</th>
                                        <th>ACTIONS</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map(order => (
                                        <tr key={order.id}>
                                            <td className="col-id">#{order.id.substring(0,10)}</td>
                                            <td>
                                                <div className="p-info">
                                                    <strong>{order.customerName || 'Client Invitée'}</strong>
                                                    <span>{order.customerEmail || 'Pas d\'email'}</span>
                                                </div>
                                            </td>
                                            <td style={{color: '#666'}}>{order.date ? new Date(order.date.seconds * 1000).toLocaleString() : 'N/A'}</td>
                                            <td>{order.items?.length || 0} articles</td>
                                            <td className="col-price">{order.total} €</td>
                                            <td>
                                                <select 
                                                    className={`order-status status-${order.status?.toLowerCase() || 'pending'}`}
                                                    value={order.status || 'Pending'}
                                                    style={{background: 'transparent', border: 'none', cursor: 'pointer'}}
                                                    onChange={async (e) => {
                                                        await updateDoc(doc(db, "orders", order.id), { status: e.target.value });
                                                        fetchGlobalStats();
                                                    }}
                                                >
                                                    <option value="Pending">En attente</option>
                                                    <option value="Shipped">Expédiée</option>
                                                    <option value="Completed">Terminée</option>
                                                </select>
                                            </td>
                                            <td className="col-actions">
                                                <button 
                                                    className="icon-btn" 
                                                    title="Voir détails"
                                                    onClick={() => { setSelectedOrder(order); setIsOrderModalOpen(true); }}
                                                >
                                                    <ChevronRight size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'users' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="users-view">
                         <header className="inventory-header">
                            <div className="header-titles">
                                <h1>Gestion des Clients</h1>
                                <span>Base de données utilisateurs et fidélité</span>
                            </div>
                        </header>
                        <div className="products-table-container">
                            <table className="products-table">
                                <thead>
                                    <tr>
                                        <th>CLIENT</th>
                                        <th>EMAIL</th>
                                        <th>INSCRIPTION</th>
                                        <th>TOTAL ACHATS</th>
                                        <th>STATUT</th>
                                        <th>ACTIONS</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {dbUsers.map(user => {
                                        const userOrders = orders.filter(o => o.userId === user.uid);
                                        const totalSpent = userOrders.reduce((acc, o) => acc + (o.total || 0), 0);
                                        
                                        return (
                                            <tr key={user.id}>
                                                <td>
                                                    <div className="col-product" style={{gap: '1rem'}}>
                                                        <div className="user-avatar" style={{width: '32px', height: '32px', fontSize: '0.7rem'}}>
                                                            {user.displayName ? user.displayName[0].toUpperCase() : (user.email ? user.email[0].toUpperCase() : '?')}
                                                        </div>
                                                        <div className="p-info">
                                                            <strong>{user.displayName || 'Sans Nom'}</strong>
                                                            <span>{user.city || 'Ville Inconnue'}{user.country ? `, ${user.country}` : ''}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>{user.email}</td>
                                                <td style={{color: '#666'}}>
                                                    {user.createdAt ? (typeof user.createdAt === 'string' ? new Date(user.createdAt).toLocaleDateString() : 'Récemment') : 'Inconnue'}
                                                </td>
                                                <td className="col-price">{totalSpent.toFixed(2)} €</td>
                                                <td><span className="status-pill active">Actif</span></td>
                                                <td className="col-actions">
                                                    <button className="icon-btn" title="Voir l'historique"><Package size={14} /></button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {dbUsers.length === 0 && (
                                        <tr>
                                            <td colSpan="6" style={{textAlign: 'center', padding: '2rem', color: '#666'}}>
                                                Aucun utilisateur trouvé dans la base de données.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'coupons' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="coupons-view">
                         <header className="inventory-header">
                            <div className="header-titles">
                                <h1>Gestion des Coupons</h1>
                                <span>Codes promotionnels et offres spéciales</span>
                            </div>
                            <button className="add-btn" onClick={() => setIsCouponModalOpen(true)}>
                                <Plus size={18} /> NOUVEAU COUPON
                            </button>
                        </header>
                        <div className="products-table-container">
                            <table className="products-table">
                                <thead>
                                    <tr>
                                        <th>CODE</th>
                                        <th>TYPE</th>
                                        <th>VALEUR</th>
                                        <th>MIN. ACHAT</th>
                                        <th>DESCRIPTION</th>
                                        <th>STATUT</th>
                                        <th>ACTIONS</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {coupons.map(cpn => (
                                        <tr key={cpn.id}>
                                            <td className="col-id" style={{fontWeight: 'bold', color: 'var(--admin-accent)'}}>{cpn.code}</td>
                                            <td>{cpn.type === 'percentage' ? 'Pourcentage' : 'Montant Fixe'}</td>
                                            <td className="col-price">{cpn.value}{cpn.type === 'percentage' ? '%' : '€'}</td>
                                            <td>{cpn.minAmount || 0} €</td>
                                            <td style={{color: '#666', fontSize: '0.8rem'}}>{cpn.description}</td>
                                            <td>
                                                <span className={`status-pill ${cpn.active ? 'active' : 'empty'}`}>
                                                    {cpn.active ? 'Actif' : 'Inactif'}
                                                </span>
                                            </td>
                                            <td className="col-actions">
                                                <button className="icon-btn delete" onClick={() => handleDeleteCoupon(cpn.id)}><Trash2 size={16} /></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {coupons.length === 0 && (
                                <div className="empty-state">
                                    <Ticket size={48} />
                                    <p>Aucun coupon actif.</p>
                                    <button onClick={() => setIsCouponModalOpen(true)}>Créer votre premier coupon</button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </main>

            {/* Modal Coupons */}
            <AnimatePresence>
                {isCouponModalOpen && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal-overlay" onClick={() => setIsCouponModalOpen(false)}>
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="admin-modal" style={{maxWidth: '500px'}} onClick={e => e.stopPropagation()}>
                            <header className="modal-header">
                                <h2>Nouveau Coupon</h2>
                                <button onClick={() => setIsCouponModalOpen(false)}><X size={24} /></button>
                            </header>
                            <form className="admin-form" onSubmit={handleAddCoupon}>
                                <div className="input-group">
                                    <label>CODE DU COUPON</label>
                                    <input 
                                        type="text" 
                                        placeholder="ex: SUMMER2024" 
                                        value={couponFormData.code}
                                        onChange={e => setCouponFormData({...couponFormData, code: e.target.value})}
                                        required 
                                    />
                                </div>
                                <div className="form-row">
                                    <div className="input-group">
                                        <label>TYPE</label>
                                        <select 
                                            className="admin-select"
                                            value={couponFormData.type}
                                            onChange={e => setCouponFormData({...couponFormData, type: e.target.value})}
                                        >
                                            <option value="percentage">Pourcentage (%)</option>
                                            <option value="fixed">Montant Fixe (€)</option>
                                        </select>
                                    </div>
                                    <div className="input-group">
                                        <label>VALEUR</label>
                                        <input 
                                            type="number" 
                                            placeholder="20" 
                                            value={couponFormData.value}
                                            onChange={e => setCouponFormData({...couponFormData, value: e.target.value})}
                                            required 
                                        />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label>MINIMUM D'ACHAT (€)</label>
                                    <input 
                                        type="number" 
                                        placeholder="0" 
                                        value={couponFormData.minAmount}
                                        onChange={e => setCouponFormData({...couponFormData, minAmount: e.target.value})}
                                    />
                                </div>
                                <div className="input-group">
                                    <label>DESCRIPTION</label>
                                    <input 
                                        type="text" 
                                        placeholder="ex: -20% sur toute la boutique" 
                                        value={couponFormData.description}
                                        onChange={e => setCouponFormData({...couponFormData, description: e.target.value})}
                                    />
                                </div>
                                <footer className="modal-footer">
                                    <button type="submit" className="save-btn" style={{width: '100%'}} disabled={loading}>
                                        <Save size={18} /> {loading ? 'CRÉATION...' : 'CRÉER LE COUPON'}
                                    </button>
                                </footer>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Modal Ajout/Édition */}
            <AnimatePresence>
                {isModalOpen && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="modal-overlay"
                        onClick={resetForm}
                    >
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            className="admin-modal"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <header className="modal-header">
                                <h2>{isEditing ? 'Modifier l\'Article' : 'Nouvel Article de Luxe'}</h2>
                                <button onClick={() => { setIsModalOpen(false); resetForm(); }}><X size={24} /></button>
                            </header>
                            
                            <form className="admin-form" onSubmit={handleSubmit}>
                                <div className="form-grid">
                                    <div className="form-left">
                                        <div className="input-group">
                                            <label>NOM DU PRODUIT</label>
                                            <input 
                                                type="text" 
                                                placeholder="ex: Sac Iconic en Cuir" 
                                                value={formData.name}
                                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                                                required
                                            />
                                        </div>

                                        <div className="input-group">
                                            <label>RAYON / SOUS-CATÉGORIE</label>
                                            <select 
                                                className="admin-select"
                                                value={formData.subCategory}
                                                onChange={(e) => setFormData({...formData, subCategory: e.target.value})}
                                                required
                                            >
                                                <option value="">Sélectionner un rayon...</option>
                                                {categories.find(c => c.id === selectedCategory)?.subCats.map(sub => (
                                                    <option key={sub} value={sub}>{sub}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="form-row">
                                            <div className="input-group">
                                                <label>PRIX (€)</label>
                                                <input 
                                                    type="number" 
                                                    placeholder="1250" 
                                                    value={formData.price}
                                                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                                                    required
                                                />
                                            </div>
                                            <div className="input-group">
                                                <label>UNITÉS EN STOCK</label>
                                                <input 
                                                    type="number" 
                                                    placeholder="40" 
                                                    value={formData.stock}
                                                    onChange={(e) => setFormData({...formData, stock: e.target.value})}
                                                    required
                                                />
                                            </div>
                                        </div>
                                        <div className="input-group">
                                            <label>DESCRIPTION</label>
                                            <textarea 
                                                placeholder="Détails du produit..." 
                                                rows="4"
                                                value={formData.description}
                                                onChange={(e) => setFormData({...formData, description: e.target.value})}
                                            ></textarea>
                                        </div>

                                        {selectedCategory === 'smart-tech' && (
                                            <div className="form-row">
                                                <div className="input-group">
                                                    <label>STOCKAGE INTERNE (ex: 256 Go)</label>
                                                    <input 
                                                        type="text" 
                                                        placeholder="256 Go" 
                                                        value={formData.storage || ''}
                                                        onChange={(e) => setFormData({...formData, storage: e.target.value})}
                                                    />
                                                </div>
                                                <div className="input-group">
                                                    <label>EXTENSION REQUISE ? (ex: MicroSD)</label>
                                                    <input 
                                                        type="text" 
                                                        placeholder="Non / MicroSD" 
                                                        value={formData.expandable || ''}
                                                        onChange={(e) => setFormData({...formData, expandable: e.target.value})}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="form-right">
                                        <div className="input-group">
                                            <label>IMAGES (3 À 5 RECOMMANDÉES)</label>
                                            <div className="image-urls-list">
                                                {formData.images.map((url, idx) => (
                                                    <div key={idx} className="image-input-item">
                                                        <div className="mini-preview">
                                                            {url ? <img src={url} alt="" /> : <ImageIcon size={14} />}
                                                        </div>
                                                        <input 
                                                            type="text" 
                                                            placeholder={`URL Image ${idx + 1}`}
                                                            value={url}
                                                            onChange={(e) => handleImageChange(idx, e.target.value)}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="variants-section">
                                            <label>COULEURS DISPONIBLES</label>
                                            <div className="color-adder">
                                                <input 
                                                    type="color" 
                                                    value={newColor.hex}
                                                    onChange={(e) => setNewColor({...newColor, hex: e.target.value})}
                                                />
                                                <input 
                                                    type="text" 
                                                    placeholder="Nom (ex: Champagne)"
                                                    value={newColor.name}
                                                    onChange={(e) => setNewColor({...newColor, name: e.target.value})}
                                                />
                                                <button type="button" onClick={addColor}><Plus size={16} /></button>
                                            </div>
                                            <div className="added-variants">
                                                {formData.colors.map(c => (
                                                    <span key={c.name} className="v-tag color-tag">
                                                        <div className="c-dot" style={{backgroundColor: c.hex}}></div>
                                                        {c.name}
                                                        <X size={12} onClick={() => removeColor(c.name)} />
                                                    </span>
                                                ))}
                                            </div>

                                            {selectedCategory !== 'smart-tech' && (
                                                <>
                                                    <label style={{marginTop: '1.5rem'}}>TAILLES DISPONIBLES</label>
                                                    <div className="standard-sizes-grid">
                                                        {standardSizes.map(size => (
                                                            <button 
                                                                key={size}
                                                                type="button"
                                                                className={`size-toggle-btn ${formData.sizes.includes(size) ? 'active' : ''}`}
                                                                onClick={() => toggleSize(size)}
                                                            >
                                                                {size}
                                                            </button>
                                                        ))}
                                                    </div>
                                                    
                                                    <div className="size-adder" style={{marginTop: '1rem'}}>
                                                        <input 
                                                            type="text" 
                                                            placeholder="Autre (ex: 42, XL...)"
                                                            value={newSize}
                                                            onChange={(e) => setNewSize(e.target.value)}
                                                        />
                                                        <button type="button" onClick={addSize}><Plus size={16} /></button>
                                                    </div>
                                                    <div className="added-variants">
                                                        {formData.sizes.filter(s => !standardSizes.includes(s)).map(s => (
                                                            <span key={s} className="v-tag">
                                                                {s}
                                                                <X size={12} onClick={() => toggleSize(s)} />
                                                            </span>
                                                        ))}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <footer className="modal-footer">
                                    <button type="button" className="cancel-btn" onClick={() => setIsModalOpen(false)}>ANNULER</button>
                                    <button type="submit" className="save-btn" disabled={loading}>
                                        <Save size={18} /> {loading ? 'SAUVEGARDE...' : 'PUBLIER LE PRODUIT'}
                                    </button>
                                </footer>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            {/* Modal Détails Commande */}
            <AnimatePresence>
                {isOrderModalOpen && selectedOrder && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal-overlay" onClick={() => setIsOrderModalOpen(false)}>
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="admin-modal" style={{maxWidth: '700px'}} onClick={e => e.stopPropagation()}>
                            <header className="modal-header">
                                <div style={{display: 'flex', flexDirection: 'column'}}>
                                    <h2>Commande #{selectedOrder.id.substring(0,10)}</h2>
                                    <span style={{fontSize: '0.8rem', color: '#666'}}>{selectedOrder.date ? new Date(selectedOrder.date.seconds * 1000).toLocaleString() : ''}</span>
                                </div>
                                <button onClick={() => setIsOrderModalOpen(false)}><X size={24} /></button>
                            </header>
                            
                            <div className="order-details-content" style={{padding: '1.5rem', maxHeight: '70vh', overflowY: 'auto'}}>
                                <div className="order-section" style={{marginBottom: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem'}}>
                                    <div className="order-info-block">
                                        <h4 style={{marginBottom: '1rem', color: '#888', fontSize: '0.7rem', letterSpacing: '1px'}}>CLIENT</h4>
                                        <p style={{fontWeight: 'bold'}}>{selectedOrder.customerName || 'Client Invitée'}</p>
                                        <p style={{color: '#666', fontSize: '0.9rem'}}>{selectedOrder.customerEmail || 'Pas d\'email'}</p>
                                        <p style={{color: '#666', fontSize: '0.9rem'}}>{selectedOrder.phone || 'Pas de téléphone'}</p>
                                    </div>
                                    <div className="order-info-block">
                                        <h4 style={{marginBottom: '1rem', color: '#888', fontSize: '0.7rem', letterSpacing: '1px'}}>EXPÉDITION</h4>
                                        <p style={{color: '#666', fontSize: '0.9rem'}}>
                                            {selectedOrder.address}<br/>
                                            {selectedOrder.postalCode} {selectedOrder.city}<br/>
                                            {selectedOrder.country}
                                        </p>
                                    </div>
                                </div>

                                <div className="order-items-list">
                                    <h4 style={{marginBottom: '1rem', color: '#888', fontSize: '0.7rem', letterSpacing: '1px'}}>ARTICLES ({selectedOrder.items?.length || 0})</h4>
                                    {selectedOrder.items?.map((item, idx) => (
                                        <div key={idx} style={{display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 0', borderBottom: '1px solid #1a1a1a'}}>
                                            <div style={{width: '50px', height: '50px', background: '#1a1a1a', borderRadius: '4px', overflow: 'hidden'}}>
                                                <img src={item.image || 'https://placehold.co/50'} alt="" style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                                            </div>
                                            <div style={{flex: 1}}>
                                                <div style={{fontWeight: 'bold'}}>{item.name}</div>
                                                <div style={{fontSize: '0.8rem', color: '#666'}}>
                                                    {item.variant?.color?.name && `Couleur: ${item.variant.color.name}`}
                                                    {item.variant?.size && ` | Taille: ${item.variant.size}`}
                                                </div>
                                            </div>
                                            <div style={{textAlign: 'right'}}>
                                                <div>{item.qty} x {item.price} €</div>
                                                <div style={{fontWeight: 'bold', color: 'var(--admin-accent)'}}>{(item.qty * item.price).toFixed(2)} €</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="order-summary" style={{marginTop: '2rem', padding: '1.5rem', background: '#0a0a0a', borderRadius: '8px'}}>
                                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem'}}>
                                        <span>Sous-total</span>
                                        <span>{(selectedOrder.total - (selectedOrder.shippingPrice || 0)).toFixed(2)} €</span>
                                    </div>
                                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem'}}>
                                        <span>Livraison</span>
                                        <span>{selectedOrder.shippingPrice || 0} €</span>
                                    </div>
                                    <div style={{display: 'flex', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #222'}}>
                                        <span style={{fontWeight: 'bold', fontSize: '1.2rem'}}>TOTAL</span>
                                        <span style={{fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--admin-accent)'}}>{selectedOrder.total} €</span>
                                    </div>
                                </div>
                            </div>

                            <footer className="modal-footer" style={{display: 'flex', gap: '1rem', padding: '1.5rem'}}>
                                <div style={{flex: 1}}>
                                    <label style={{fontSize: '0.7rem', color: '#666', marginBottom: '0.5rem', display: 'block'}}>MODIFIER LE STATUT</label>
                                    <select 
                                        className="admin-select"
                                        style={{width: '100%', background: '#1a1a1a', border: '1px solid #333'}}
                                        value={selectedOrder.status || 'Pending'}
                                        onChange={(e) => handleUpdateOrderStatus(selectedOrder.id, e.target.value)}
                                    >
                                        <option value="Pending">En attente</option>
                                        <option value="Shipped">Expédiée</option>
                                        <option value="Completed">Terminée</option>
                                        <option value="Cancelled">Annulée</option>
                                    </select>
                                </div>
                                <div style={{display: 'flex', alignItems: 'flex-end'}}>
                                    <button className="add-btn" onClick={() => setIsOrderModalOpen(false)}>FERMER</button>
                                </div>
                            </footer>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminDashboard;
