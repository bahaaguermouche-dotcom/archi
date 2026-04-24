import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { db } from '../firebase/config';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import './Home.css';

const Home = () => {
  const { setTheme } = useTheme();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const q = query(collection(db, "categories"), orderBy("order", "asc"));
        const querySnapshot = await getDocs(q);
        let data = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Correction dynamique pour CULTURE & VIE et Fallbacks images
        const imageFallbacks = {
          'fashion-women': 'https://img.freepik.com/free-photo/pretty-woman-long-brown-dress-enjoying-sunny-day-lovable-white-girl-retro-attire-walking-down-street_197531-11307.jpg?semt=ais_hybrid&w=740&q=80',
          'fashion-men': 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?q=80&w=2400&auto=format&fit=crop',
          'smart-tech': 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=2400&auto=format&fit=crop',
          'gaming': 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2400&auto=format&fit=crop',
          'culture': 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=2400&auto=format&fit=crop'
        };

        data = data.map(cat => {
          let updatedCat = { ...cat };
          if (cat.title?.toUpperCase().includes('CULTURE')) {
            updatedCat = { ...updatedCat, id: 'culture', theme: 'culture' };
          }
          
          // Force fallback si l'image est locale (file://) ou absente
          if (!updatedCat.image || updatedCat.image.startsWith('file://')) {
            updatedCat.image = imageFallbacks[updatedCat.id] || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2000&auto=format&fit=crop';
          }
          
          return updatedCat;
        });

        if (data.length > 0) {
          setCategories(data);
        } else {
          setCategories(fallbackCategories);
        }
      } catch (error) {
        console.error("Erreur Firestore:", error);
        setCategories(fallbackCategories);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handlePortalEntry = (item) => {
    console.log("Navigating to:", item.id, item.theme);
    // Animation de transition vers l'univers
    document.body.classList.add('switching-portal');
    setTimeout(() => {
      setTheme(item.theme || 'portal');
      navigate(`/category/${item.id}`);
      document.body.classList.remove('switching-portal');
    }, 500);
  };

  if (loading) return <div className="loading">CHARGEMENT DES PORTAILS...</div>;

  return (
    <div className="home-container">
      <header className="home-header">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="luxury-title"
        >
          SÉLECTEUR DE <span>PORTAILS</span>
        </motion.h1>
        <p className="luxury-subtitle">Choisissez votre univers de prestige</p>
      </header>

      <div className="bento-grid-luxury">
        {categories.map((item, index) => (
          <motion.div
            key={item.id}
            className={`bento-item-luxury ${item.id}`}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.6 }}
            whileHover={{ y: -10, scale: 1.02 }}
            onClick={() => handlePortalEntry(item)}
          >
            <div className="bento-image-wrapper">
              <img src={item.image} alt={item.title} className="bento-img" />
              <div className="bento-gradient-overlay"></div>
              <div className="bento-content-luxury">
                <span className="bento-tag">DÉCOUVRIR</span>
                <h2 className="bento-title-luxury">{item.title}</h2>
                <div className="bento-divider"></div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// Données par défaut (celles de votre image)
const fallbackCategories = [
  { id: 'fashion-women', title: 'MODE FEMMES', image: 'https://plus.unsplash.com/premium_photo-1673356333154-21f0c7b26019?q=80&w=2400&auto=format&fit=crop', theme: 'fashion-women', order: 1 },
  { id: 'fashion-men', title: 'MODE HOMMES', image: 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?q=80&w=2400&auto=format&fit=crop', theme: 'fashion-men', order: 2 },
  { id: 'smart-tech', title: 'SMART TECH', image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=2400&auto=format&fit=crop', theme: 'smart-tech', order: 5 },
  { id: 'gaming', title: 'JEUX VIDÉO', image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2400&auto=format&fit=crop', theme: 'gaming', order: 4 },
  { id: 'kids', title: 'ENFANTS', image: 'https://images.unsplash.com/photo-1519704943960-da368e722ff4?q=80&w=2000&auto=format&fit=crop', theme: 'kids', order: 3 },
  { id: 'beauty-care', title: 'BEAUTÉ & SOINS', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc4033c8?q=80&w=2000&auto=format&fit=crop', theme: 'beauty', order: 6 },
  { id: 'sport-fitness', title: 'SPORT & FITNESS', image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2000&auto=format&fit=crop', theme: 'sport', order: 7 },
  { id: 'home-appliances', title: 'ÉLECTRONIQUE', image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=2000&auto=format&fit=crop', theme: 'appliances', order: 8 },
  { id: 'culture', title: 'CULTURE & VIE', image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=2000&auto=format&fit=crop', theme: 'culture', order: 9 }
];

export default Home;
