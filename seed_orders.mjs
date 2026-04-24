import { db } from './src/firebase/config.js';
import { collection, doc, addDoc, setDoc, Timestamp } from 'firebase/firestore';

const seedStats = async () => {
    console.log("🚀 Lancement du peuplement de la base de données...");

    try {
        // 1. Ajouter des produits si nécessaire (utilisant la collection existante)
        const productsRef = collection(db, "products");
        
        // 2. Ajouter quelques commandes de démonstration
        const orders = [
            {
                customerName: "Marie Laurent",
                customerEmail: "marie.l@example.com",
                total: 2450.00,
                status: "Completed",
                date: Timestamp.fromDate(new Date("2024-03-25")),
                items: [{ name: "Sac Iconic", price: 1250 }, { name: "Robe de Gala", price: 1200 }]
            },
            {
                customerName: "Jean Dupont",
                customerEmail: "j.dupont@test.com",
                total: 890.00,
                status: "Shipped",
                date: Timestamp.fromDate(new Date("2024-03-26")),
                items: [{ name: "Montre Connectée", price: 890 }]
            },
            {
                customerName: "Sophie Martin",
                customerEmail: "sophie.m@service.com",
                total: 125.50,
                status: "Pending",
                date: Timestamp.fromDate(new Date()),
                items: [{ name: "Livre d'Art", price: 125.50 }]
            }
        ];

        console.log("📦 Création des commandes de test...");
        for (const order of orders) {
            await addDoc(collection(db, "orders"), order);
        }

        console.log("✨ Base de données prête pour le Dashboard !");
        process.exit(0);
    } catch (error) {
        console.error("❌ Erreur lors du seeding:", error);
        process.exit(1);
    }
};

seedStats();
