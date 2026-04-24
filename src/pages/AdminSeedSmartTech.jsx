import React, { useState } from 'react';
import { db } from '../firebase/config';
import { collection as firestoreCollection, addDoc as firestoreAddDoc } from 'firebase/firestore';

const smartTechProducts = [
    {
        name: "iPhone 15 Pro",
        price: 1229.00,
        category: "smart-tech",
        subCategory: "smartphones",
        image: "https://placehold.co/600x600/f5f5f7/1d1d1f?text=iPhone+15+Pro",
        description: "Forgé dans le titane et doté de la puce A17 Pro révolutionnaire. Un appareil photo professionnel ultra-polyvalent.",
        brand: "Apple"
    },
    {
        name: "MacBook Pro 14\" M3",
        price: 1999.00,
        category: "smart-tech",
        subCategory: "ordinateurs-portables",
        image: "https://placehold.co/600x600/f5f5f7/1d1d1f?text=MacBook+Pro",
        description: "L'ordinateur portable pro le plus avancé. Des performances stupéfiantes, un superbe écran Liquid Retina XDR, et jusqu'à 22 heures d'autonomie.",
        brand: "Apple"
    },
    {
        name: "iMac 24\" M3",
        price: 1599.00,
        category: "smart-tech",
        subCategory: "ordinateurs-bureau",
        image: "https://placehold.co/600x600/f5f5f7/1d1d1f?text=iMac+24",
        description: "Un design incroyablement fin, rendu possible par la puce M3. Écran Retina 4.5K immersif de 24 pouces.",
        brand: "Apple"
    },
    {
        name: "iPad Pro 12.9\"",
        price: 1469.00,
        category: "smart-tech",
        subCategory: "tablettes",
        image: "https://placehold.co/600x600/f5f5f7/1d1d1f?text=iPad+Pro",
        description: "Écran Liquid Retina XDR captivant. Propulsé par la puce M2. L'expérience iPad ultime.",
        brand: "Apple"
    },
    {
        name: "Apple Watch Series 9",
        price: 449.00,
        category: "smart-tech",
        subCategory: "montres",
        image: "https://placehold.co/600x600/f5f5f7/1d1d1f?text=Apple+Watch",
        description: "Un processeur plus puissant. Une façon magique d'utiliser votre montre sans toucher l'écran. Un écran deux fois plus lumineux.",
        brand: "Apple"
    },
    {
        name: "AirPods Max",
        price: 579.00,
        category: "smart-tech",
        subCategory: "casques",
        image: "https://placehold.co/600x600/f5f5f7/1d1d1f?text=AirPods+Max",
        description: "Le son haute fidélité s'allie à la meilleure Réduction de bruit active du marché.",
        brand: "Apple"
    },
    {
        name: "Samsung Galaxy S24 Ultra",
        price: 1469.00,
        category: "smart-tech",
        subCategory: "smartphones",
        image: "https://placehold.co/600x600/f5f5f7/1d1d1f?text=Galaxy+S24",
        description: "Bienvenue dans l'ère de l'IA mobile. Cadre en titane, écran de 6.8 pouces plat, et stylet S Pen intégré.",
        brand: "Samsung"
    },
    {
        name: "Sony WH-1000XM5",
        price: 349.00,
        category: "smart-tech",
        subCategory: "casques",
        image: "https://placehold.co/600x600/f5f5f7/1d1d1f?text=Sony+XM5",
        description: "Casque à réduction de bruit sans fil, 30h d'autonomie, charge rapide, appels mains libres optimisés.",
        brand: "Sony"
    }
];

const AdminSeedSmartTech = () => {
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState('');

    const handleSeed = async () => {
        setLoading(true);
        setStatus('Initializing Smart Tech Database Integration...');
        
        try {
            for (const product of smartTechProducts) {
                setStatus(`Uploading: ${product.name}...`);
                const docRef = await firestoreAddDoc(firestoreCollection(db, 'products'), {
                    ...product,
                    createdAt: new Date()
                });
                console.log(`Produit ajouté : ${product.name} (ID: ${docRef.id})`);
            }
            setStatus('✅ 100% SUCCESS. Smart Tech Database is fully populated.');
        } catch (error) {
            console.error('Erreur lors de l\'ajout des produits :', error);
            setStatus(`❌ ERROR: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            padding: '40px',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", sans-serif',
            backgroundColor: '#F5F5F7',
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#1D1D1F'
        }}>
            <h1 style={{ fontWeight: 600, letterSpacing: '-0.02em', fontSize: '2.5rem', marginBottom: '10px' }}>
                Smart Tech Setup
            </h1>
            <p style={{ color: '#86868B', marginBottom: '40px', fontSize: '1.2rem' }}>
                Populate your database with the latest technology products.
            </p>

            <button 
                onClick={handleSeed}
                disabled={loading}
                style={{
                    backgroundColor: '#0066CC',
                    color: '#fff',
                    border: 'none',
                    padding: '16px 32px',
                    borderRadius: '980px',
                    fontSize: '1.1rem',
                    fontWeight: 500,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 14px rgba(0, 102, 204, 0.3)',
                    transition: 'all 0.2s',
                    opacity: loading ? 0.7 : 1
                }}
            >
                {loading ? 'Processing...' : 'Deploy Product Catalog'}
            </button>

            {status && (
                <div style={{
                    marginTop: '30px',
                    padding: '20px',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '16px',
                    width: '100%',
                    maxWidth: '500px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                    textAlign: 'center',
                    fontWeight: 500
                }}>
                    {status}
                </div>
            )}
        </div>
    );
};

export default AdminSeedSmartTech;
