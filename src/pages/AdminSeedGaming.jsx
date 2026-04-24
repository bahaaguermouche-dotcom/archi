import React, { useState } from 'react';
import { db } from '../firebase/config';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

const GamingProductsSeed = () => {
    const [status, setStatus] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const gamingProducts = [
        // CONSOLES
        {
            name: "Console S-Tier X1",
            price: 549,
            description: "Unité matérielle de nouvelle génération. Décodage quantique, processeur 5.2GHz et SSD NVMe ultrarapide pour une immersion sans compromis.",
            images: [
                "https://images.unsplash.com/photo-1665041982909-8a86864a1e49?q=80&w=1200"
            ],
            category: "gaming",
            subCategory: "Consoles",
            isNew: true
        },
        {
            name: "Station Portable Orion",
            price: 399,
            description: "La puissance du Hub principal au creux de vos mains. Écran OLED 120Hz et refroidissement liquide miniaturisé.",
            images: [
                "https://images.unsplash.com/photo-1614729939124-032f0b56c9ce?q=80&w=1200"
            ],
            category: "gaming",
            subCategory: "Consoles"
        },
        // CLAVIERS
        {
            name: "Clavier Méca CHRY_BLU",
            price: 189,
            description: "Châssis en alliage aérospatial. Switches opto-mécaniques bleus avec retour haptique accentué et éclairage néon dynamique programmable via le Hub.",
            images: [
                "https://images.unsplash.com/photo-1595225476474-87563907a212?q=80&w=1200"
            ],
            category: "gaming",
            subCategory: "Claviers",
            isNew: false
        },
        {
            name: "Terminal Type-75 Mini",
            price: 145,
            description: "Format 75% optimisé pour l'espace. Frappe silencieuse (switches Red) pour les missions discrètes et macros intégrées.",
            images: [
                "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?q=80&w=1200"
            ],
            category: "gaming",
            subCategory: "Claviers"
        },
        // SOURIS
        {
            name: "Souris Optique PRO-M73",
            price: 120,
            description: "Précision chirurgicale avec un capteur 25600 DPI. Poids plume (62g) avec exosquelette en fibre de carbone et connectivité sans fil 0.1ms.",
            images: [
                "https://laoufi.com/wp-content/uploads/2022/05/souris-pro-m73.jpg"
            ],
            category: "gaming",
            subCategory: "Souris",
            isNew: true
        },
        {
            name: "Pointeur Ergonomique X-Aim",
            price: 89,
            description: "Conception verticale réduisant la tension musculaire lors des longues sessions d'extraction. 9 boutons configurables.",
            images: [
                "https://images.unsplash.com/photo-1615663245857-ac1eeb534cb0?q=80&w=1200"
            ],
            category: "gaming",
            subCategory: "Souris"
        },
        // CHAISES
        {
            name: "Chaise Ergo Skell",
            price: 340,
            description: "Support cybersquelettique complet. Ajustement lombaire adaptatif et matériaux thermorégulés conçus pour des temps de déploiement étendus.",
            images: [
                "https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?q=80&w=1200"
            ],
            category: "gaming",
            subCategory: "Chaises",
            isNew: false
        },
        {
            name: "Fauteuil de Commandement V2",
            price: 520,
            description: "L'équipement ultime des opérateurs. Siège en cuir synthétique anti-déchirure, coussinets à mémoire de forme et structure en acier renforcé.",
            images: [
                "https://images.unsplash.com/photo-1598550476439-6847785fcea6?q=80&w=1200"
            ],
            category: "gaming",
            subCategory: "Chaises",
            isNew: true
        },
        // JEUX
        {
            name: "Orbital Strike: The Game",
            price: 69,
            description: "Rejoignez le réseau. Protégez le secteur 04 dans ce FPS tactique multijoueur ultra-compétitif. Moteur physique de dernière génération.",
            images: [
                "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTDDYH4ruI1TS4FJm5aRF8CDG-_VAQeHgNtw&s"
            ],
            category: "gaming",
            subCategory: "Jeux",
            isNew: true
        },
        {
            name: "Cyber Odyssey 2088",
            price: 75,
            description: "Explorez un monde ouvert cyberpunk sans limites. Forgez votre propre histoire au milieu des mégacorporations corrompues.",
            images: [
                "https://images.unsplash.com/photo-1621252179027-94459d278660?q=80&w=1200"
            ],
            category: "gaming",
            subCategory: "Jeux"
        },
        {
            name: "Nexus Racing",
            price: 50,
            description: "Stimulateur de conduite quantique. Pilotez des vaisseaux anti-gravité à des vitesses inconcevables sur des circuits générés procéduralement.",
            images: [
                "https://images.unsplash.com/photo-1606144042871-2edc9cbe6df4?q=80&w=1200"
            ],
            category: "gaming",
            subCategory: "Jeux"
        }
    ];

    const runSeed = async () => {
        setLoading(true);
        setStatus('Initialisation de la transmission de données...');
        try {
            const colRef = collection(db, 'products');
            for (const p of gamingProducts) {
                setStatus(`Ajout de l'unité : ${p.name}...`);
                await addDoc(colRef, {
                    ...p,
                    createdAt: serverTimestamp()
                });
            }
            setStatus('✅ ' + gamingProducts.length + ' unités intégrées avec succès ! Redirection vers le Hub...');
            setTimeout(() => navigate('/category/gaming/tous'), 2000);
        } catch (err) {
            console.error(err);
            setStatus('❌ Erreur de transmission : ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ 
            height: '100vh', 
            background: '#090e17', 
            color: '#fff', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'center', 
            alignItems: 'center',
            fontFamily: '"Orbitron", sans-serif'
        }}>
            <h1 style={{ color: '#00e5ff', letterSpacing: '2px' }}>SYSTÈME D'INJECTION GAMING</h1>
            <p style={{ margin: '2rem 0', fontSize: '1rem', color: '#8b9bb4', fontFamily: '"Rajdhani", sans-serif' }}>
                {status || `Prêt à injecter ${gamingProducts.length} modules d'équipement dans la base de données.`}
            </p>
            <button 
                onClick={runSeed} 
                disabled={loading}
                style={{
                    background: 'transparent',
                    color: '#00e5ff',
                    padding: '1.5rem 3rem',
                    border: '1px solid #00e5ff',
                    borderRadius: '2px',
                    fontWeight: '800',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    letterSpacing: '2px',
                    boxShadow: loading ? 'none' : '0 0 15px rgba(0, 229, 255, 0.2)',
                    opacity: loading ? 0.5 : 1,
                    transition: 'all 0.3s'
                }}
            >
                {loading ? 'TRANSMISSION...' : 'DÉMARRER LE DÉPLOIEMENT'}
            </button>
        </div>
    );
};

export default GamingProductsSeed;
