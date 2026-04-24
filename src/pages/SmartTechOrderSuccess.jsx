import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Search, ShoppingBag, User } from 'lucide-react';
import './SmartTechOrderSuccess.css';
import './SmartTech.css';

const SmartTechOrderSuccess = () => {
    const navigate = useNavigate();
    const [orderData, setOrderData] = useState(null);

    useEffect(() => {
        const data = sessionStorage.getItem('lastOrder');
        if (data) {
            try {
                setOrderData(JSON.parse(data));
            } catch (e) {
                console.error("Error parsing order details", e);
            }
        }
    }, []);

    const orderId = orderData ? orderData.id.substring(0, 10).toUpperCase() : 'ST-' + Math.random().toString(36).substring(2, 8).toUpperCase();

    return (
        <div className="tech-success-page">
            <header className="tech-header">
                <div className="tech-logo" onClick={() => navigate('/')}>
                    Portal <span style={{ fontWeight: 300 }}>Tech</span>
                </div>
                <div className="tech-header-actions">
                    <button className="tech-icon-btn"><Search size={18} /></button>
                    <button className="tech-icon-btn" onClick={() => navigate('/category/smart-tech/orders')}><User size={18} /></button>
                </div>
            </header>

            <motion.div 
                className="tech-success-container"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
            >
                <div className="tech-success-icon">
                    <Check size={40} strokeWidth={3} />
                </div>
                
                <h1>Commande confirmée.</h1>
                <p>
                    Merci pour votre achat. Nous avons bien reçu votre commande et 
                    nous vous enverrons un email de confirmation contenant les détails 
                    et le suivi de la livraison très prochainement.
                </p>

                <div className="tech-order-ref">
                    <span>Numéro de commande</span>
                    <strong>{orderId}</strong>
                </div>

                <div className="tech-success-actions">
                    <button className="tech-btn-primary" onClick={() => navigate('/category/smart-tech/orders')}>
                        Suivre ma commande
                    </button>
                    <button className="tech-btn-outline" onClick={() => navigate('/category/smart-tech/tous')}>
                        Retour à l'accueil
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default SmartTechOrderSuccess;
