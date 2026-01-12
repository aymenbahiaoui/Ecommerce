import { Head, usePage } from "@inertiajs/react";
import Navbar from '../Navbar';
import { useState, useMemo } from "react";
import { Inertia } from "@inertiajs/inertia";
import axios from 'axios';
import Footer from "../Footer";

export default function Index({ produits, categories }) {
    const { auth, cartCount: initialCartCount, wishlistCount: initialWishlistCount } = usePage().props;

    const [localCartCount, setLocalCartCount] = useState(initialCartCount || 0);
    const [localWishlistCount, setLocalWishlistCount] = useState(initialWishlistCount || 0);

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [hoveredProduct, setHoveredProduct] = useState(null);

    const ShowProduit = (id) => Inertia.get(route('boutique.show', id));

    const handleAddToCart = (id) => {
        if (!auth.user) {
            alert('Veuillez vous connecter pour ajouter des produits au panier.');
            return;
        }
        
        axios.post(`/cart/add/${id}`).then(() => {
            setLocalCartCount(prev => prev + 1);
            const cartIcon = document.querySelector('a[aria-label="Cart"]');
            if (cartIcon) {
                cartIcon.classList.add('animate-ping');
                setTimeout(() => cartIcon.classList.remove('animate-ping'), 500);
            }
        }).catch((error) => {
            console.error('Cart add error:', error.response?.data);
            if (error.response?.status === 401) {
                alert('Veuillez vous connecter pour ajouter des produits au panier.');
            } else {
                alert(error.response?.data?.message || 'Une erreur est survenue.');
            }
        });
    };

    const filteredProduits = useMemo(() => {
        return produits.filter((p) => {
            const matchesSearch = p.nom.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesCategory = selectedCategory === "all" || (p.categorie && p.categorie.id.toString() === selectedCategory);
            return matchesSearch && matchesCategory;
        }); 
    }, [produits, searchQuery, selectedCategory]);

    const produitsParCategorieFiltres = useMemo(() => {
        return filteredProduits.reduce((acc, p) => {
            const cat = p.categorie ? p.categorie.nom : "Non catégorisé";
            acc[cat] = acc[cat] || [];
            acc[cat].push(p);
            return acc;
        }, {});
    }, [filteredProduits]);

    return (
        <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
            <Navbar auth={auth} cartCount={localCartCount} wishlistCount={localWishlistCount} />
            <Head title="Boutique" />

            <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 py-16 px-4 text-white text-center">
                <h1 className="text-4xl md:text-5xl font-bold mb-4">Découvrez Notre Collection</h1>
                <p className="text-lg opacity-90 mb-8">Des produits exceptionnels pour chaque besoin</p>

                <div className="max-w-md mx-auto relative">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Rechercher un produit..."
                        className="w-full p-4 rounded-full text-gray-800 shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-300"
                    />
                    <svg className="absolute right-4 top-4 h-5 w-5 text-gray-500"
                        fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <button
                        onClick={() => setSelectedCategory("all")}
                        className={`px-6 py-2 rounded-full transition-all ${selectedCategory === "all"
                            ? "bg-white text-blue-600 shadow-lg"
                            : "bg-white/20 text-white hover:bg-white hover:text-blue-600"}`}
                    >Toutes</button>
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id.toString())}
                            className={`px-6 py-2 rounded-full transition-all ${selectedCategory === cat.id.toString()
                                ? "bg-white text-blue-600 shadow-lg"
                                : "bg-white/20 text-white hover:bg-white hover:text-blue-600"}`}
                        >{cat.nom}</button>
                    ))}
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-12">
                {Object.entries(produitsParCategorieFiltres).map(([categorie, produits]) => (
                    <section key={categorie} className="mb-16">
                        <h2 className="text-3xl font-bold text-gray-800 mb-6 border-b-4 border-gradient-to-r from-blue-400 to-purple-400 inline-block">{categorie}</h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                            {produits.map((p) => (
                                <div key={p.id}
                                    className="bg-white rounded-xl shadow-lg overflow-hidden relative group transition-all duration-500 hover:shadow-2xl hover:-translate-y-2">
                                    <div className="relative h-56 overflow-hidden">
                                        <img
                                            src={`storage/${p.image}`}
                                            alt={p.nom}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <button
                                                onClick={() => ShowProduit(p.id)}
                                                className="px-5 py-2 bg-white text-blue-600 rounded-full font-semibold hover:bg-blue-600 hover:text-white transition-all">
                                                Voir détails
                                            </button>
                                        </div>
                                    </div>
                                    <div className="p-5">
                                        <span className="text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-medium">{p.categorie ? p.categorie.nom : "Non catégorisé"}</span>
                                        <h3 className="text-lg font-bold mt-3 text-gray-800">{p.nom}</h3>
                                        <p className="text-blue-600 font-bold text-xl mb-4">{p.prix} MAD</p>
                                        <button
                                            onClick={() => handleAddToCart(p.id)}
                                            className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white py-2 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all flex items-center justify-center">
                                            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                            </svg>
                                            Ajouter au panier
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
            <Footer/>
        </main>
    );
}
