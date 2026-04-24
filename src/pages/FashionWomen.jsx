import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { useProducts } from '../hooks/useProducts';
import { useCart } from '../context/CartContext';
import { db } from '../firebase/config';
import { doc, getDoc } from 'firebase/firestore';
import { Search, ShoppingBag, Play } from 'lucide-react';
import './FashionWomen.css';

const FashionWomen = () => {
  const navigate = useNavigate();
  const { setTheme } = useTheme();
  const { products, loading: productsLoading } = useProducts('fashion-women');
  const { cartItems } = useCart();
  const womenCartCount = cartItems.filter(i => i.universe === 'women').reduce((sum, i) => sum + i.qty, 0);
  const [categoryData, setCategoryData] = useState(null);

  useEffect(() => {
    setTheme('fashion-women');
    
    const fetchCategory = async () => {
      const docRef = doc(db, 'categories', 'fashion-women');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setCategoryData(docSnap.data());
      }
    };
    fetchCategory();
  }, [setTheme]);

  const subCategories = [
    "ROBES (DRESSES)", "CHEMISIERS (BLOUSES)", "PANTALONS (PANTALONES)", 
    "JUPES (FALDA)", "CHAUSSURES (SHOES)", "SACS (BAGS)", "VÊTEMENTS DE SPORT"
  ];

  const handleCategoryClick = (title) => {
    navigate(`/category/fashion-women/dresses?sub=${title}`);
  };

  const gridCategories = [
    { title: "Robes", image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800&auto=format&fit=crop" },
    { title: "Chemisiers", image: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?q=80&w=800&auto=format&fit=crop" },
    { title: "Pantalons", image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=800&auto=format&fit=crop" },
    { title: "Jupes", image: "https://i8.amplience.net/i/manor/10003786392_01?fmt=auto&h=920&w=920" },
    { title: "Accessoires", image: "https://www.bemypsy.com/wp-content/uploads/2024/10/Les_accessoires_mode_femme_que_vous_ne_saviez_pas_essentiels_.webp" },
    { title: "Mode Sportive", image: "https://assets.laboutiqueofficielle.com/w_450,q_auto,f_auto/media/products/2024/06/19/adidas_424725_IX3744_20240827T144523_01.jpg" }
  ];

  return (
    <div className="fashion-portal">
      {/* Header Premium */}
      <nav className="fashion-header">
        <ul className="header-nav-links">
          <li onClick={() => navigate('/category/fashion-women/dresses')}>SHOPPING</li>
          <li onClick={() => navigate('/checkout')}>PANIER {womenCartCount > 0 && <span className="cart-count-badge">({womenCartCount})</span>}</li>
          <li onClick={() => navigate('/category/fashion-women/orders')}>COMMANDES</li>
        </ul>
      </nav>

      {/* Hero Section centered and rounded */}
      <section className="fashion-hero-v2">
        <div className="hero-image-wrapper">
          <img 
            src="https://www.shutterstock.com/image-photo/full-length-stylish-multicultural-women-260nw-1855048690.jpg" 
            alt="Main Fashion Hero" 
          />
          <div className="hero-overlay-v2">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2 }}
              className="hero-text-center"
            >
              <span className="hero-date">PRINTEMPS — ÉTÉ 2024</span>
              <h1 className="hero-main-title">L'Art de la Mode</h1>
              <p className="hero-tagline">
                Une symphonie de soie, de dentelle et d'audace. Découvrez notre collection entre luxe et légèreté.
              </p>
              <button className="hero-action-btn">
                EXPLORER LA COLLECTION <span className="arrow">→</span>
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Inline Sub-nav */}
      <div className="inline-subnav">
        {subCategories.map((cat, i) => (
          <React.Fragment key={cat}>
            <span className="subnav-item">{cat}</span>
            {i < subCategories.length - 1 && <span className="separator">|</span>}
          </React.Fragment>
        ))}
      </div>

      {/* Category Bento Grid V2 */}
      <section className="vestiaire-section">
        <span className="section-subtitle-small">CATÉGORIES</span>
        <h2 className="section-main-title">L'Essentiel du Vestiaire</h2>
        
        <div className="vestiaire-grid">
          {gridCategories.map((item, idx) => (
            <motion.div 
              key={item.title}
              className="vestiaire-item"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => handleCategoryClick(item.title)}
            >
              <img src={item.image} alt={item.title} />
              <div className="item-label">
                <h3>{item.title}</h3>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Campaign Section */}
      <section className="campaign-section">
        <div className="campaign-container">
          <div className="campaign-media">
            <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1280&auto=format&fit=crop" alt="Campaign" />
            <div className="play-button-overlay">
              <div className="play-circle">
                <Play size={24} fill="white" />
              </div>
            </div>
          </div>
          <div className="campaign-info">
            <span className="campaign-label">LA CAMPAGNE</span>
            <h2 className="campaign-title">Vision d'un été sans fin</h2>
            <p className="campaign-quote">
              "La mode n'est pas seulement une question de vêtements. C'est la façon dont nous habitons le monde, une poésie silencieuse qui parle de notre mouvement vers l'inconnu."
            </p>
            <a href="#" className="campaign-link">PARCOURIR LE FILM</a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default FashionWomen;
