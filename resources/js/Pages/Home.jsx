import { Inertia } from '@inertiajs/inertia';
import { usePage } from '@inertiajs/react';
import axios from 'axios';
import { FaShoppingCart, FaStar, FaRegStar, FaArrowRight, FaHeart } from 'react-icons/fa';
import { FiTruck, FiDollarSign, FiShield, FiGift } from 'react-icons/fi';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';

export default function Home({ categories, produits, cartCount = 0, auth: propAuth }) {
    const pageAuth = usePage().props.auth;
    const pageCartCount = usePage().props.cartCount;
    const pageWishlistCount = usePage().props.wishlistCount;
    const auth = propAuth || pageAuth;
    const [isScrolled, setIsScrolled] = useState(false);
    const [hoveredProduct, setHoveredProduct] = useState(null);
    const [wishlist, setWishlist] = useState([]);
    
    const [localCartCount, setLocalCartCount] = useState(pageCartCount || cartCount || 0);
    const [localWishlistCount, setLocalWishlistCount] = useState(pageWishlistCount || 0);

    const [reviews, setReviews] = useState([]);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [eligibleProducts, setEligibleProducts] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [reviewForm, setReviewForm] = useState({
        rating: 2,
        comment: ''
    });
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);

    console.log('Home component - pageCartCount:', pageCartCount, 'cartCount prop:', cartCount, 'localCartCount:', localCartCount);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        if (auth.user) {
            axios.get('/wishlist/user')
                .then(response => {
                    setWishlist(response.data);
                    setLocalWishlistCount(response.data.length);
                })
                .catch(error => {
                    console.error('Erreur lors du chargement de la wishlist:', error);
                });
        }
    }, [auth.user]);

    useEffect(() => {
        axios.get('/reviews')
            .then(response => {
                setReviews(response.data);
            })
            .catch(error => {
                console.error('Erreur lors du chargement des avis:', error);
            });
    }, []);

    useEffect(() => {
        if (auth.user) {
            axios.get('/reviews/eligibility')
                .then(response => {
                    if (response.data.eligible) {
                        setEligibleProducts(response.data.products);
                        setTimeout(() => {
                            setShowReviewModal(true);
                        }, 2000);
                    }
                })
                .catch(error => {
                    console.error('Erreur lors de la vérification d\'éligibilité:', error);
                });
        }
    }, [auth.user]);

    const handleAddToCart = (produitId) => {
        console.log('Adding to cart - produitId:', produitId, 'current localCartCount:', localCartCount);
        
        if (!auth.user) {
            showToast('Veuillez vous connecter pour ajouter des produits au panier.', 'error');
            return;
        }
        
        axios.post(`/cart/add/${produitId}`)
            .then(response => {
                console.log('Cart add response:', response.data);
                showToast(response.data.message, 'success');
                
                setTimeout(() => {
                    setLocalCartCount(prev => {
                        const newCount = prev + 1;
                        console.log('Updated cart count from', prev, 'to', newCount);
                        return newCount;
                    });
                }, 100);
                
                const cartIcon = document.querySelector('a[aria-label="Cart"]');
                if (cartIcon) {
                    cartIcon.classList.add('animate-ping');
                    setTimeout(() => cartIcon.classList.remove('animate-ping'), 500);
                }
            }).catch(error => {
                console.error('Cart add error:', error.response?.data);
                
                if (error.response?.status === 401) {
                    showToast('Veuillez vous connecter pour ajouter des produits au panier.', 'error');
                } else if (error.response?.status === 422) {
                    showToast(error.response?.data?.message || 'Données invalides.', 'error');
                } else {
                    showToast(error.response?.data?.message || "Une erreur est survenue.", 'error');
                }
            });
    };

    const toggleWishlist = async (produitId) => {
        if (!auth.user) {
            showToast('Veuillez vous connecter pour ajouter des produits à vos favoris.', 'error');
            return;
        }

        try {
            const response = await axios.post('/wishlist/add', {
                produit_id: produitId
            });
            
            if (wishlist.includes(produitId)) {
                setWishlist(wishlist.filter(id => id !== produitId));
                setLocalWishlistCount(prev => prev - 1);
            } else {
                setWishlist([...wishlist, produitId]);
                setLocalWishlistCount(prev => prev + 1);
            }
            
            showToast(response.data.message, 'success');
            
            const wishlistIcon = document.querySelector('a[aria-label="Wishlist"]');
            if (wishlistIcon) {
                wishlistIcon.classList.add('animate-ping');
                setTimeout(() => wishlistIcon.classList.remove('animate-ping'), 500);
            }
        } catch (error) {
            console.error('Erreur wishlist :', error);
            
            if (error.response?.status === 401) {
                showToast('Veuillez vous connecter pour ajouter des produits à vos favoris.', 'error');
            } else {
                showToast(error.response?.data?.message || 'Erreur lors de l\'ajout à la wishlist', 'error');
            }
        }
    };


    const ShowProduit = (produitId) => {
        Inertia.get(route('boutique.show', produitId)); 
    };

    const handleReviewSubmit = async () => {
        if (!selectedProduct || !reviewForm.comment.trim()) {
            showToast('Veuillez sélectionner un produit et écrire un commentaire.', 'error');
            return;
        }

        setIsSubmittingReview(true);
        try {
            const response = await axios.post('/reviews', {
                produit_id: selectedProduct.id,
                rating: reviewForm.rating,
                comment: reviewForm.comment
            });

            showToast(response.data.message, 'success');
            setShowReviewModal(false);
            setSelectedProduct(null);
            setReviewForm({ rating: 5, comment: '' });
            
            const reviewsResponse = await axios.get('/reviews');
            setReviews(reviewsResponse.data);
            
            setEligibleProducts(prev => prev.filter(p => p.id !== selectedProduct.id));
        } catch (error) {
            showToast(error.response?.data?.message || 'Une erreur est survenue.', 'error');
        } finally {
            setIsSubmittingReview(false);
        }
    };

    const [toast, setToast] = useState({ show: false, message: '', type: '' });

    const showToast = (message, type) => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
    };

    const renderStars = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        
        for (let i = 0; i < fullStars; i++) {
            stars.push(<FaStar key={`full-${i}`} className="text-yellow-400" />);
        }
        
        if (hasHalfStar) {
            stars.push(<FaStar key="half" className="text-yellow-400 opacity-70" />);
        }
        
        const emptyStars = 5 - stars.length;
        for (let i = 0; i < emptyStars; i++) {
            stars.push(<FaRegStar key={`empty-${i}`} className="text-yellow-400" />);
        }
        
        return stars;
    }
    const fadeInUp = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    const staggerContainer = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    return (
        <div className="bg-gray-50 overflow-hidden">
            <div className="">
            <AnimatePresence>
                {toast.show && (
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        className={`fixed top-20 right-4 z-50 p-4 rounded-lg shadow-lg ${
                            toast.type === 'success' 
                                ? 'bg-green-500 text-white' 
                                : 'bg-red-500 text-white'
                        }`}
                    >
                        {toast.message}
                    </motion.div>
                )}
            </AnimatePresence>
            

            <section className="h-screen flex items-center justify-center relative bg-gray-900 text-white overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <img 
                        src="https://images.unsplash.com/photo-1563013544-824ae1b704d3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80" 
                        alt="Background" 
                        className="w-full h-full object-cover opacity-60 transform scale-110" 
                        style={{ transform: `scale(1.1) translateY(${window.scrollY * 0.3}px)` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/70 to-transparent"></div>
                </div>
                

                <motion.div 
                    initial="hidden"
                    animate="visible"
                    variants={staggerContainer}
                    className="relative z-10 text-center p-6 max-w-4xl mx-auto"
                >
                    <motion.h1 variants={fadeInUp} className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600">
                            Découvrez Nos Offres Exclusives
                        </span>
                    </motion.h1>
                    <motion.p variants={fadeInUp} className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto text-gray-300">
                        Des produits de qualité au meilleur prix. Achetez maintenant et profitez de réductions spéciales !
                    </motion.p>
                    <motion.div variants={fadeInUp} className="flex gap-4 justify-center">
                        <a 
                            href="/boutique" 
                            className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-full text-lg font-semibold transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                        >
                            Explorer la Boutique
                        </a>
                        <a 
                            href="#produits" 
                            className="px-8 py-4 bg-transparent border-2 border-white hover:bg-white/10 text-white rounded-full text-lg font-semibold transition-all"
                        >
                            Voir les Produits
                        </a>
                    </motion.div>
                </motion.div>

                <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
                    </svg>
                </div>
            </section>


            <div className="fixed inset-0 overflow-hidden -z-10 pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
                <div className="absolute top-1/2 right-1/4 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
                <div className="absolute bottom-1/4 left-1/2 w-64 h-64 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
            </div>


            <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto ">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <motion.div 
                        whileHover={{ y: -5 }}
                        className="text-center p-8 rounded-xl bg-white hover:bg-gradient-to-br from-blue-50 to-indigo-50 transition-all border border-gray-100"
                    >
                        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-100 text-blue-600 mb-4">
                            <FiTruck className="h-8 w-8" />
                        </div>
                        <h3 className="text-xl font-medium text-gray-900 mb-3">Livraison Rapide</h3>
                        <p className="text-gray-600">
                            Recevez vos commandes en 24-48 heures avec notre service de livraison express.
                        </p>
                    </motion.div>
                    
                    <motion.div 
                        whileHover={{ y: -5 }}
                        className="text-center p-8 rounded-xl bg-white hover:bg-gradient-to-br from-green-50 to-blue-50 transition-all border border-gray-100"
                    >
                        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 text-green-600 mb-4">
                            <FiDollarSign className="h-8 w-8" />
                        </div>
                        <h3 className="text-xl font-medium text-gray-900 mb-3">Garantie Satisfait ou Remboursé</h3>
                        <p className="text-gray-600">
                            30 jours pour retourner votre produit si vous n'êtes pas satisfait.
                        </p>
                    </motion.div>
                    
                    <motion.div 
                        whileHover={{ y: -5 }}
                        className="text-center p-8 rounded-xl bg-white hover:bg-gradient-to-br from-purple-50 to-pink-50 transition-all border border-gray-100"
                    >
                        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-purple-100 text-purple-600 mb-4">
                            <FiShield className="h-8 w-8" />
                        </div>
                        <h3 className="text-xl font-medium text-gray-900 mb-3">Paiement Sécurisé</h3>
                        <p className="text-gray-600">
                            Paiement 100% sécurisé avec cryptage SSL et protection des données.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
                <div className="absolute -top-32 left-0 w-full h-32 bg-gradient-to-b from-transparent to-gray-50 -z-10"></div>
                
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 relative inline-block">
                        <span className="relative z-10">Nos Catégories</span>
                        <span className="absolute bottom-0 left-0 w-full h-2 bg-gradient-to-r from-blue-400 to-purple-400 opacity-30 -z-10 transform -translate-y-1 scale-x-75"></span>
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Parcourez nos différentes catégories de produits pour trouver exactement ce dont vous avez besoin.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {categories && categories.length > 0 ? (
                        categories.map((item, index) => (
                            <motion.div 
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="relative h-64 rounded-xl overflow-hidden shadow-lg group transition-all duration-500 hover:shadow-2xl hover:-translate-y-2"
                            >
                                <img 
                                    src={`storage/${item.image}`} 
                                    alt={item.image} 
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-6">
                                    <h3 className="text-2xl font-bold text-white mb-2 transition-transform duration-500 group-hover:-translate-y-2">
                                        {item.nom}
                                    </h3>
                                    <a 
                                        href="#" 
                                        className="inline-flex items-center text-white opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0"
                                    >
                                        Voir les produits
                                        <FaArrowRight className="ml-2 transition-transform group-hover:translate-x-1" />
                                    </a>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <p className="text-center w-full text-gray-500 col-span-full py-12">
                            Aucune catégorie disponible pour le moment
                        </p>
                    )}
                </div>

                <div className="text-center mt-12">
                    <motion.a 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        href="/categories" 
                        className="inline-flex items-center px-6 py-3 border border-transparent text-lg font-medium rounded-full shadow-sm text-white bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 transition-all transform hover:-translate-y-1 hover:shadow-lg"
                    >
                        Voir toutes les catégories
                    </motion.a>
                </div>
            </section>

            <section id="produits" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-gradient-to-b from-gray-50 to-white">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 relative inline-block">
                        <span className="relative z-10">Nos Produits Populaires</span>
                        <span className="absolute bottom-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 to-blue-400 opacity-30 -z-10 transform -translate-y-1 scale-x-75"></span>
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Découvrez nos produits les plus populaires sélectionnés spécialement pour vous.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {produits && produits.length > 0 ? (
                        produits.map((item) => (
                            <motion.div 
                                key={item.id}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5 }}
                                className="bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2 relative"
                                onMouseEnter={() => setHoveredProduct(item.id)}
                                onMouseLeave={() => setHoveredProduct(null)}
                            >
                                <button 
                                    onClick={() => toggleWishlist(item.id)}
                                    className={`absolute top-3 right-3 z-10 p-2 rounded-full ${wishlist.includes(item.id) ? 'text-red-500 bg-white/90' : 'text-gray-400 bg-white/90 hover:text-red-500'}`}
                                >
                                    <FaHeart className={`transition-all ${wishlist.includes(item.id) ? 'scale-110' : 'scale-100'}`} />
                                </button>
                                
                                {item.discount && (
                                    <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full z-10">
                                        -{item.discount}%
                                    </div>
                                )}
                                
                                <div className="relative overflow-hidden h-64">
                                    <img 
                                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" 
                                        src={`storage/${item.image}`} 
                                        alt={item.nom} 
                                    />
                                    <AnimatePresence>
                                    </AnimatePresence>
                                </div>
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-xl font-bold text-gray-900 line-clamp-1">
                                            {item.nom}
                                        </h3>
                                        <div className="flex flex-col items-end">
                                            {item.discount ? (
                                                <>
                                                    <span className="text-gray-400 text-sm line-through">{item.prix} €</span>
                                                    <span className="bg-blue-100 text-blue-800 text-sm font-semibold px-2.5 py-0.5 rounded-full">
                                                        {Math.round(item.prix * (1 - item.discount/100))} €
                                                    </span>
                                                </>
                                            ) : (
                                                <span className="bg-blue-100 text-blue-800 text-sm font-semibold px-2.5 py-0.5 rounded-full">
                                                    {item.prix} €
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center mb-3">
                                        <div className="flex mr-2">
                                                                                        {item.stock > 10 ? (
                                            <span className='text-green-700'>disponible</span>
                                            ) : item.stock > 0 ? (
                                            <span className='text-orange-500'>bientôt en rupture</span>
                                            ) : (
                                            <span className='text-red-600'>pas disponible</span>
                                            )}

                                        </div>
                                        <span className="text-sm text-gray-500">({item.stock})</span>
                                    </div>
                                    
                                    <p className="text-gray-600 mb-4 line-clamp-2">
                                        {item.description}
                                    </p>
                                    
                                    <div className="flex gap-3">
                                        <motion.button 
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => ShowProduit(item.id)}
                                            className="flex-1 flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                        >
                                            Voir détails
                                        </motion.button>
                                        <motion.button 
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => handleAddToCart(item.id)}
                                            className="flex-1 flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                        >
                                            Ajouter
                                        </motion.button>
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <p className="text-center w-full text-gray-500 col-span-full py-12">
                            Aucun produit disponible pour le moment
                        </p>
                    )}
                </div>

                <div className="text-center mt-12">
                    <motion.a 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        href="/boutique" 
                        className="inline-flex items-center px-6 py-3 border border-transparent text-lg font-medium rounded-full shadow-sm text-white bg-gradient-to-r from-green-600 to-blue-700 hover:from-green-700 hover:to-blue-800 transition-all transform hover:-translate-y-1 hover:shadow-lg"
                    >
                        Voir tous les produits
                    </motion.a>
                </div>
            </section>

            

            <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-6">Abonnez-vous à notre newsletter</h2>
                    <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
                        Recevez des offres exclusives, des réductions et des conseils directement dans votre boîte de réception.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
                        <input 
                            type="email" 
                            placeholder="Votre email" 
                            className="flex-1 px-4 py-3 rounded-lg border-0 focus:ring-2 focus:ring-blue-300 text-gray-900"
                        />
                        <motion.button 
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="px-6 py-3 bg-white text-blue-700 font-semibold rounded-lg hover:bg-gray-100 transition-all"
                        >
                            S'abonner
                        </motion.button>
                    </div>
                    <p className="text-sm text-blue-200 mt-4">
                        Nous ne partagerons jamais votre email avec des tiers.
                    </p>
                </div>
            </section>

            <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-white">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 relative inline-block">
                        <span className="relative z-10">Ce que disent nos clients</span>
                        <span className="absolute bottom-0 left-0 w-full h-2 bg-gradient-to-r from-yellow-400 to-orange-400 opacity-30 -z-10 transform -translate-y-1 scale-x-75"></span>
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Découvrez les avis de nos clients satisfaits.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {reviews.length > 0 ? (
                        reviews.slice(0, 6).map((review, index) => (
                            <motion.div 
                                key={review.id}
                                whileHover={{ y: -5 }}
                                className="bg-gray-50 p-6 rounded-xl border border-gray-200"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <div className="flex mb-4">
                                    {renderStars(review.rating)}
                                </div>
                                <p className="text-gray-700 mb-4 italic">
                                    "{review.comment}"
                                </p>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <img 
                                            src={`https://randomuser.me/api/portraits/${index % 2 === 0 ? 'women' : 'men'}/${index + 1}.jpg`} 
                                            alt="Client" 
                                            className="w-10 h-10 rounded-full mr-3"
                                        />
                                        <div>
                                            <h4 className="font-medium text-gray-900">{review.user?.name || 'Client'}</h4>
                                            <p className="text-sm text-gray-500">
                                                {new Date(review.created_at).toLocaleDateString('fr-FR')}
                                            </p>
                                        </div>
                                    </div>
                                    {review.produit && (
                                        <div className="text-xs text-gray-400">
                                            {review.produit.nom}
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))
                    ) : (
        
                        [1, 2, 3].map((item) => (
                            <motion.div 
                                key={item}
                                whileHover={{ y: -5 }}
                                className="bg-gray-50 p-6 rounded-xl border border-gray-200"
                            >
                                <div className="flex mb-4">
                                    {renderStars(5)}
                                </div>
                                <p className="text-gray-700 mb-4 italic">
                                    "J'ai reçu ma commande en moins de 24h ! Le produit est exactement comme décrit et la qualité est exceptionnelle. Je recommande vivement !"
                                </p>
                                <div className="flex items-center">
                                    <img 
                                        src={`https://randomuser.me/api/portraits/${item % 2 === 0 ? 'women' : 'men'}/${item}0.jpg`} 
                                        alt="Client" 
                                        className="w-10 h-10 rounded-full mr-3"
                                    />
                                    <div>
                                        <h4 className="font-medium text-gray-900">Client {item}</h4>
                                        <p className="text-sm text-gray-500">Depuis {2023 - item}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </section>

            <AnimatePresence>
                {showReviewModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
                        onClick={() => setShowReviewModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-xl p-6 w-full max-w-md"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="text-center mb-6">
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                    Partagez votre expérience !
                                </h3>
                                <p className="text-gray-600">
                                    Nous aimerions connaître votre avis sur vos achats récents.
                                </p>
                            </div>

                            {eligibleProducts.length > 0 && (
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Sélectionnez un produit :
                                    </label>
                                    <select
                                        value={selectedProduct?.id || ''}
                                        onChange={(e) => {
                                            const product = eligibleProducts.find(p => p.id == e.target.value);
                                            setSelectedProduct(product);
                                        }}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="">Choisissez un produit...</option>
                                        {eligibleProducts.map(product => (
                                            <option key={product.id} value={product.id}>
                                                {product.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Note :
                                </label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button
                                            key={star}
                                            onClick={() => setReviewForm(prev => ({ ...prev, rating: star }))}
                                            className={`text-2xl ${reviewForm.rating >= star ? 'text-yellow-400' : 'text-gray-300'}`}
                                        >
                                            <FaStar />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Votre avis :
                                </label>
                                <textarea
                                    value={reviewForm.comment}
                                    onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                                    placeholder="Partagez votre expérience avec ce produit..."
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                                    rows="4"
                                />
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowReviewModal(false)}
                                    className="flex-1 px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleReviewSubmit}
                                    disabled={isSubmittingReview || !selectedProduct || !reviewForm.comment.trim()}
                                    className={`flex-1 px-4 py-2 text-white rounded-lg transition-colors ${
                                        isSubmittingReview || !selectedProduct || !reviewForm.comment.trim()
                                            ? 'bg-gray-400 cursor-not-allowed'
                                            : 'bg-blue-600 hover:bg-blue-700'
                                    }`}
                                >
                                    {isSubmittingReview ? 'Envoi...' : 'Envoyer'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <style jsx>{`
                @keyframes blob {
                    0% { transform: translate(0px, 0px) scale(1); }
                    33% { transform: translate(30px, -50px) scale(1.1); }
                    66% { transform: translate(-20px, 20px) scale(0.9); }
                    100% { transform: translate(0px, 0px) scale(1); }
                }
                .animate-blob {
                    animation: blob 7s infinite;
                }
                .animation-delay-2000 {
                    animation-delay: 2s;
                }
                .animation-delay-4000 {
                    animation-delay: 4s;
                }
            `}</style>
            </div>
        </div>
    )
}