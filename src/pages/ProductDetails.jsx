import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { ShoppingCart, Heart, ChevronDown, ArrowLeft, CheckCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';
import { db } from '../firebase/config';
import { doc, getDoc } from 'firebase/firestore';
import './ProductDetails.css';

const ProductDetails = ({ product }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { setTheme } = useTheme();
  const { addToCart, cartItems } = useCart();
  const womenCartCount = cartItems.filter(i => i.universe === 'women').reduce((sum, i) => sum + i.qty, 0);
  const [addedToast, setAddedToast] = useState(false);
  const [firebaseProduct, setFirebaseProduct] = useState(null);
  const [loading, setLoading] = useState(!product);
  
  // Données par défaut si le produit n'est pas fourni (démo)
  const defaultProduct = {
    name: 'Robe de Soirée Éthérée',
    price: 1250,
    description: "Une silhouette fluide sculptée dans la soie la plus pure, capturant l'essence d'une nuit étoilée. Chaque pli raconte une histoire d'artisanat d'exception et d'élégance intemporelle.",
    images: ["https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=1200"],
    colors: [{ name: 'Rose Poudré', hex: '#f4c2c2' }],
    sizes: [34, 36, 38, 40, 42]
  };

  useEffect(() => {
    setTheme('fashion-women');
    
    if (id && !product) {
        const fetchProduct = async () => {
            try {
                const docRef = doc(db, 'products', id);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setFirebaseProduct({ id: docSnap.id, ...docSnap.data() });
                }
            } catch (err) {
                console.error("Error fetching product:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }
  }, [id, product, setTheme]);

  const p = product || firebaseProduct || defaultProduct;

  const [selectedSize, setSelectedSize] = useState(p.sizes?.[0] || 'Unica');
  const [selectedColor, setSelectedColor] = useState(p.colors?.[0] || {name: 'Default', hex: '#000'});
  const [currentImage, setCurrentImage] = useState(p.images?.[0] || '');
  const [activeAccordion, setActiveAccordion] = useState(null);
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [showZoom, setShowZoom] = useState(false);

  // Mettre à jour les sélections quand p change (une fois chargé depuis Firebase)
  useEffect(() => {
      if (p) {
          setSelectedSize(p.sizes?.[0]);
          setSelectedColor(p.colors?.[0]);
          setCurrentImage(p.images?.[0]);
      }
  }, [p]);

  const reviews = [
    {
      id: 1,
      user: "Sophie L.",
      rating: 5,
      date: "12 Mars 2024",
      comment: "Une pièce absolument sublime. La soie est d'une qualité rare et la coupe est parfaite. Je me sens comme une reine."
    }
  ];



  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.pageX - left - window.scrollX) / width) * 100;
    const y = ((e.pageY - top - window.scrollY) / height) * 100;
    setZoomPos({ x, y });
  };

  const accordionData = [
    {
      id: 'desc',
      title: 'COMPOSITION & ENTRETIEN',
      content: 'Soie 100% naturelle d\'Italie. Doublure en satin de soie. Nettoyage à sec uniquement par un spécialiste du luxe.'
    },
    {
      id: 'atelier',
      title: 'SAVOIR-FAIRE ATELIER',
      content: 'Chaque pièce est confectionnée à la main dans notre atelier parisien.'
    },
    {
        id: 'delivery',
        title: 'LIVRAISON & RETOURS',
        content: 'Livraison express offerte en main propre. Retours gratuits sous 14 jours.'
    }
  ];

  const relatedProducts = [
    {
      id: 1,
      name: "Robe Cocktail Midnight",
      price: "980 €",
      image: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?q=80&w=800&auto=format&fit=crop"
    },
    {
        id: 2,
        name: "Voile de Soie Poudré",
        price: "450 €",
        image: "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?q=80&w=800&auto=format&fit=crop"
    }
  ];

  return (
    <div className="product-page">
      <nav className="fashion-header">
        <ul className="header-nav-links">
          <li onClick={() => navigate('/category/fashion-women/dresses')}>SHOPPING</li>
          <li onClick={() => navigate('/checkout')}>PANIER {womenCartCount > 0 && <span>({womenCartCount})</span>}</li>
          <li onClick={() => navigate('/category/fashion-women/orders')}>COMMANDES</li>
        </ul>
      </nav>

      <div className="back-navigation">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} /> RETOUR
        </button>
      </div>

      <div className="product-main-container">
        <div className="product-gallery">
          <div 
            className="main-image-container"
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setShowZoom(true)}
            onMouseLeave={() => setShowZoom(false)}
          >
            <motion.img 
              key={currentImage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              src={currentImage} 
              alt={p.name} 
              className="main-product-image"
            />
            {showZoom && (
              <div 
                className="zoom-overlay" 
                style={{ 
                  backgroundImage: `url(${currentImage})`,
                  backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`
                }}
              />
            )}
          </div>
          <div className="thumbnail-gallery">
            {p.images.map((img, idx) => (
              <div 
                key={idx} 
                className={`thumbnail-wrapper ${currentImage === img ? 'active' : ''}`}
                onClick={() => setCurrentImage(img)}
              >
                <img src={img} alt={`Vue ${idx + 1}`} />
              </div>
            ))}
          </div>
        </div>

        <div className="product-info-panel">
          <nav className="product-breadcrumb">
            <span>HAUTE COUTURE</span> / <span>MODES</span>
          </nav>

          <h1 className="product-title">{p.name}</h1>
          <div className="product-price">{p.price} €</div>

          <p className="product-description">{p.description}</p>

          <div className="color-selection-section">
            <div className="selection-header">
              <span>COULEUR : <strong>{selectedColor.name}</strong></span>
            </div>
            <div className="color-options">
              {p.colors.map((color, idx) => (
                <div 
                  key={idx}
                  className={`color-swatch-outer ${selectedColor.hex === color.hex ? 'active' : ''}`}
                  onClick={() => setSelectedColor(color)}
                >
                  <div className="color-swatch-inner" style={{ backgroundColor: color.hex }}></div>
                </div>
              ))}
            </div>
          </div>

          <div className="size-section">
            <div className="size-header">
              <span>SÉLECTIONNER LA TAILLE</span>
              <a href="#guide" className="size-guide-link">GUIDE DES TAILLES</a>
            </div>
            <div className="size-options">
              {p.sizes.map(size => (
                <button 
                  key={size}
                  className={`size-opt ${selectedSize === size ? 'active' : ''}`}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="action-buttons">
            <button className="add-to-cart-btn" onClick={() => {
              addToCart({ id, ...p }, selectedSize, selectedColor);
              setAddedToast(true);
              setTimeout(() => setAddedToast(false), 2500);
            }}>
              <ShoppingCart size={20} /> AJOUTER AU PANIER
            </button>
            <button className="wishlist-btn" onClick={() => navigate('/checkout')} title="Voir le panier">
              <ShoppingCart size={18} />
              {womenCartCount > 0 && <span className="cart-badge-mini">{womenCartCount}</span>}
            </button>
          </div>
          <AnimatePresence>
            {addedToast && (
              <motion.div
                className="added-toast"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
              >
                <CheckCircle size={16} /> Article ajouté au panier !
              </motion.div>
            )}
          </AnimatePresence>

          <div className="product-accordions">
            {accordionData.map((item) => (
              <div key={item.id} className="accordion-item">
                <button 
                  className={`accordion-trigger ${activeAccordion === item.id ? 'active' : ''}`}
                  onClick={() => setActiveAccordion(activeAccordion === item.id ? null : item.id)}
                >
                  {item.title}
                  <ChevronDown size={16} className={`chevron-icon ${activeAccordion === item.id ? 'rotate' : ''}`} />
                </button>
                <motion.div 
                  className="accordion-content"
                  initial={false}
                  animate={{ height: activeAccordion === item.id ? 'auto' : 0, opacity: activeAccordion === item.id ? 1 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <p>{item.content}</p>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
