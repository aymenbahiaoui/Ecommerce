import { Head, usePage } from "@inertiajs/react";
import { Inertia } from '@inertiajs/inertia';
import Navbar from '../Navbar';
import axios from 'axios';
import { FaArrowLeft, FaShoppingCart, FaStar, FaComment, FaHeart, FaShare, FaEye, FaCheckCircle, FaTimesCircle, FaRegStar, FaRegHeart, FaRegShareSquare } from 'react-icons/fa';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Show({ produit }) {
    const { auth, cartCount: initialCartCount, wishlistCount: initialWishlistCount } = usePage().props;
    
    const [localCartCount, setLocalCartCount] = useState(initialCartCount || 0);
    const [localWishlistCount, setLocalWishlistCount] = useState(initialWishlistCount || 0);
    const [reviews, setReviews] = useState([]);
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
    const [reviewResult, setReviewResult] = useState(null);
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);
    
    const [selectedImage, setSelectedImage] = useState(0);
    const [isImageModalOpen, setIsImageModalOpen] = useState(false);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [quantity, setQuantity] = useState(1);

    const handleAddToCart = (produitId) => {
        axios.post(`/cart/add/${produitId}`, { quantity })
            .then(response => {
                setLocalCartCount(prev => prev + quantity);
                
                const cartIcon = document.querySelector('a[aria-label="Cart"]');
                if (cartIcon) {
                    cartIcon.classList.add('animate-ping');
                    setTimeout(() => cartIcon.classList.remove('animate-ping'), 500);
                }

                showNotification('Produit ajouté au panier!', 'success');
            })
            .catch(error => {
                showNotification(error.response?.data?.message || "Erreur lors de l'ajout au panier.", 'error');
            });
    }

    const showNotification = (message, type) => {
        const notification = document.createElement('div');
        notification.className = `fixed top-24 right-6 z-50 px-6 py-3 rounded-xl shadow-lg text-white font-medium flex items-center ${
            type === 'success' ? 'bg-green-500' : 'bg-red-500'
        }`;
        notification.innerHTML = `
            ${type === 'success' ? 
                '<svg class="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>' : 
                '<svg class="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>'
            }
            ${message}
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('opacity-0', 'translate-x-8', 'transition-all', 'duration-300');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    };

    const toggleWishlist = () => {
        axios.post(`/wishlist/toggle/${produit.id}`)
            .then(response => {
                setIsWishlisted(!isWishlisted);
                setLocalWishlistCount(prev => isWishlisted ? prev - 1 : prev + 1);
                
                showNotification(
                    isWishlisted ? 'Retiré des favoris' : 'Ajouté aux favoris!', 
                    isWishlisted ? 'info' : 'success'
                );
            })
            .catch(error => {
                showNotification(error.response?.data?.message || "Erreur lors de la mise à jour des favoris.", 'error');
            });
    };

    useEffect(() => {
        loadReviews();
        checkWishlistStatus();
    }, []);

    const checkWishlistStatus = async () => {
        try {
            const response = await axios.get(`/wishlist/check/${produit.id}`);
            setIsWishlisted(response.data.isWishlisted);
        } catch (error) {
            console.error('Error checking wishlist status:', error);
        }
    };

    const loadReviews = async () => {
        try {
            const response = await axios.get(`/reviews/product/${produit.id}`);
            if (response.data.success) {
                setReviews(response.data.reviews);
            }
        } catch (error) {
            console.error('Error loading reviews:', error);
            setReviews([]);
        }
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        setIsSubmittingReview(true);
        setReviewResult(null);

        try {
            const response = await axios.post('/reviews', {
                produit_id: produit.id,
                rating: reviewData.rating,
                comment: reviewData.comment
            });

            if (response.data.success) {
                setReviewResult({
                    success: true,
                    message: response.data.message
                });
                
                setReviewData({ rating: 5, comment: '' });
                setShowReviewForm(false);
                await loadReviews();
                setTimeout(() => setReviewResult(null), 3000);
            }
        } catch (error) {
            setReviewResult({
                success: false,
                message: error.response?.data?.message || 'Une erreur est survenue lors de l\'ajout de l\'avis.'
            });
        } finally {
            setIsSubmittingReview(false);
        }
    };

    const handleReviewInputChange = (field, value) => {
        setReviewData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const averageRating = reviews.length > 0 
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
        : 0;

    const productImages = [produit.image, ...(produit.additional_images || [])].filter(Boolean);

    const handleReturn = () => {
        window.history.back();
    }

    const ratingDistribution = [0, 0, 0, 0, 0];
    reviews.forEach(review => {
        ratingDistribution[5 - review.rating]++;
    });

    return (
        <main className="bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 min-h-screen">
            <Head title={`Produit: ${produit.nom}`} />
            <Navbar auth={auth} cartCount={localCartCount} wishlistCount={localWishlistCount} />

            {/* Floating action buttons */}
            <div className="fixed right-6 bottom-6 z-40 flex flex-col space-y-4">
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={toggleWishlist}
                    className="p-4 bg-white rounded-full shadow-xl text-red-500 hover:bg-red-50 transition-colors"
                >
                    {isWishlisted ? (
                        <FaHeart className="text-2xl" />
                    ) : (
                        <FaRegHeart className="text-2xl" />
                    )}
                </motion.button>
                
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="p-4 bg-white rounded-full shadow-xl text-blue-500 hover:bg-blue-50 transition-colors"
                >
                    <FaRegShareSquare className="text-2xl" />
                </motion.button>
            </div>

            <div className="container mx-auto p-6 pt-24">
                {/* Breadcrumb */}
                <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="mb-6"
                >
                    <button
                        onClick={handleReturn}
                        className="flex items-center text-gray-600 hover:text-blue-600 transition-colors"
                    >
                        <FaArrowLeft className="mr-2" />
                        Retour aux produits
                    </button>
                </motion.div>

                {/* Main Product Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Product Information (Sticky) */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24">
                            {/* Product Images */}
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-6 mb-8"
                            >
                                {/* Main Image */}
                                <div className="relative group">
                                    <img
                                        src={`/storage/${productImages[selectedImage]}`}
                                        alt={produit.nom}
                                        className="w-full h-[400px] object-cover rounded-3xl shadow-2xl border-4 border-white cursor-pointer transform transition-all duration-300 group-hover:scale-[1.02]"
                                        onClick={() => setIsImageModalOpen(true)}
                                    />
                                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300 rounded-3xl flex items-center justify-center">
                                        <FaEye className="text-white text-4xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                    </div>
                                    
                                    {/* Stock indicator */}
                                    {produit.stock <= 10 && (
                                        <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-md">
                                            {produit.stock <= 3 ? 'Bientôt épuisé!' : 'Stock limité!'}
                                        </div>
                                    )}
                                </div>

                                {/* Thumbnail Images */}
                                {productImages.length > 1 && (
                                    <div className="flex space-x-4 overflow-x-auto pb-2">
                                        {productImages.map((image, index) => (
                                            <motion.img
                                                key={index}
                                                src={`/storage/${image}`}
                                                alt={`${produit.nom} ${index + 1}`}
                                                className={`w-16 h-16 object-cover rounded-xl cursor-pointer border-2 transition-all duration-200 ${
                                                    selectedImage === index 
                                                        ? 'border-blue-500 scale-110' 
                                                        : 'border-gray-200 hover:border-blue-300'
                                                }`}
                                                onClick={() => setSelectedImage(index)}
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                            />
                                        ))}
                                    </div>
                                )}
                            </motion.div>

                            {/* Product Details */}
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="space-y-6"
                            >
                                {/* Category Badge */}
                                <div className="flex items-center space-x-4">
                                    <span className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                                        {produit.categorie ? produit.categorie.nom : "Non catégorisé"}
                                    </span>
                                    <div className="flex items-center space-x-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <FaStar 
                                                key={star}
                                                className={`text-lg ${
                                                    star <= averageRating 
                                                        ? 'text-yellow-400' 
                                                        : 'text-gray-300'
                                                }`}
                                            />
                                        ))}
                                        <span className="ml-2 text-gray-600 font-medium">
                                            ({reviews.length} avis)
                                        </span>
                                    </div>
                                </div>

                                {/* Product Title */}
                                <h1 className="text-3xl font-extrabold text-gray-900 leading-tight">
                                    {produit.nom}
                                </h1>

                                {/* Price */}
                                <div className="flex items-center space-x-4">
                                    <span className="text-3xl font-bold text-blue-600">
                                        {produit.prix} MAD
                                    </span>
                                    {produit.prix_original && (
                                        <span className="text-lg text-gray-500 line-through">
                                            {produit.prix_original} MAD
                                        </span>
                                    )}
                                    {produit.prix_original && (
                                        <span className="text-sm bg-red-500 text-white px-2 py-1 rounded">
                                            -{Math.round((1 - produit.prix/produit.prix_original)*100)}%
                                        </span>
                                    )}
                                </div>

                                {/* Stock */}
                                <div className="flex items-center">
                                    <span className="text-lg text-gray-500 mr-2">
                                        Stock: {produit.stock} unités
                                    </span>
                                    {produit.stock > 0 && (
                                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                                            <div 
                                                className="bg-green-500 h-2.5 rounded-full" 
                                                style={{ width: `${Math.min(100, (produit.stock / 10) * 100)}%` }}
                                            ></div>
                                        </div>
                                    )}
                                </div>

                                {/* Quantity Selector */}
                                <div className="flex items-center space-x-4">
                                    <span className="text-lg font-medium text-gray-700">Quantité:</span>
                                    <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                                        <button 
                                            onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                                            className="px-3 py-2 bg-gray-100 hover:bg-gray-200 transition-colors"
                                        >
                                            -
                                        </button>
                                        <span className="px-4 py-2 bg-white font-medium">{quantity}</span>
                                        <button 
                                            onClick={() => setQuantity(prev => Math.min(produit.stock, prev + 1))}
                                            className="px-3 py-2 bg-gray-100 hover:bg-gray-200 transition-colors"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>

                                {/* Description */}
                                <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-inner">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-3">Description</h3>
                                    <p className="text-gray-700 leading-relaxed">{produit.description}</p>
                                </div>

                                {/* Key Features */}
                                {produit.features && produit.features.length > 0 && (
                                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
                                        <h3 className="text-lg font-semibold text-gray-800 mb-3">Caractéristiques</h3>
                                        <ul className="space-y-2">
                                            {produit.features.map((feature, index) => (
                                                <li key={index} className="flex items-start">
                                                    <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                                                    </svg>
                                                    <span className="text-gray-700">{feature}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="flex flex-col space-y-4">
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => handleAddToCart(produit.id)}
                                        disabled={produit.stock <= 0}
                                        className={`w-full inline-flex items-center justify-center text-lg px-8 py-4 rounded-2xl font-semibold shadow-lg transition-all duration-200 relative overflow-hidden ${
                                            produit.stock <= 0
                                                ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                                                : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white hover:shadow-xl'
                                        }`}
                                    >
                                        <span className="relative z-10 flex items-center">
                                            <FaShoppingCart className="mr-3 text-xl" />
                                            {produit.stock <= 0 ? 'Rupture de stock' : 'Ajouter au Panier'}
                                        </span>
                                        <span className="absolute inset-0 bg-white opacity-0 hover:opacity-10 transition-opacity"></span>
                                    </motion.button>

                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setShowReviewForm(!showReviewForm)}
                                        className="w-full inline-flex items-center justify-center bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white text-lg px-6 py-4 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                                    >
                                        <FaComment className="mr-2" />
                                        Laisser un avis
                                    </motion.button>
                                </div>
                            </motion.div>
                        </div>
                    </div>

                    {/* Right Column - Reviews */}
                    <div className="lg:col-span-2">
                        {/* Review Form */}
                        <AnimatePresence>
                            {showReviewForm && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="bg-white rounded-3xl shadow-xl p-8 mb-8 border border-gray-100"
                                >
                                    <div className="flex items-center mb-6">
                                        <FaStar className="text-3xl text-yellow-500 mr-4" />
                                        <h2 className="text-2xl font-bold text-gray-800">
                                            Laisser un avis pour {produit.nom}
                                        </h2>
                                    </div>

                                    {/* Review Result */}
                                    {reviewResult && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className={`mb-6 p-4 rounded-xl flex items-center ${
                                                reviewResult.success 
                                                    ? 'bg-green-100 border border-green-300 text-green-800' 
                                                    : 'bg-red-100 border border-red-300 text-red-800'
                                            }`}
                                        >
                                            {reviewResult.success ? (
                                                <FaCheckCircle className="text-xl mr-3" />
                                            ) : (
                                                <FaTimesCircle className="text-xl mr-3" />
                                            )}
                                            <span className="font-medium">{reviewResult.message}</span>
                                        </motion.div>
                                    )}

                                    <form onSubmit={handleReviewSubmit} className="space-y-6">
                                        {/* Rating */}
                                        <div>
                                            <label className="block text-lg font-semibold text-gray-700 mb-4">
                                                Note (1-5 étoiles)
                                            </label>
                                            <div className="flex space-x-2">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <motion.button
                                                        key={star}
                                                        type="button"
                                                        whileHover={{ scale: 1.2 }}
                                                        whileTap={{ scale: 0.9 }}
                                                        onClick={() => handleReviewInputChange('rating', star)}
                                                        className={`text-4xl transition-colors ${
                                                            reviewData.rating >= star
                                                                ? 'text-yellow-400'
                                                                : 'text-gray-300'
                                                        } hover:text-yellow-400`}
                                                    >
                                                        ★
                                                    </motion.button>
                                                ))}
                                            </div>
                                            <p className="text-sm text-gray-600 mt-2">
                                                Note sélectionnée: {reviewData.rating}/5
                                            </p>
                                        </div>

                                        {/* Comment */}
                                        <div>
                                            <label className="block text-lg font-semibold text-gray-700 mb-3">
                                                Commentaire
                                            </label>
                                            <textarea
                                                value={reviewData.comment}
                                                onChange={(e) => handleReviewInputChange('comment', e.target.value)}
                                                placeholder="Partagez votre expérience avec ce produit..."
                                                className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 resize-none text-lg"
                                                rows="5"
                                                required
                                                minLength="10"
                                            />
                                            <p className="text-sm text-gray-600 mt-2">
                                                Minimum 10 caractères
                                            </p>
                                        </div>

                                        {/* Submit Buttons */}
                                        <div className="flex justify-end space-x-4">
                                            <motion.button
                                                type="button"
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => setShowReviewForm(false)}
                                                className="px-6 py-3 bg-gray-500 text-white rounded-xl font-semibold hover:bg-gray-600 transition-colors"
                                            >
                                                Annuler
                                            </motion.button>
                                            <motion.button
                                                type="submit"
                                                disabled={isSubmittingReview}
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                className={`px-8 py-3 rounded-xl font-semibold text-white transition-all flex items-center ${
                                                    isSubmittingReview
                                                        ? 'bg-gray-400 cursor-not-allowed'
                                                        : 'bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600'
                                                }`}
                                            >
                                                {isSubmittingReview ? (
                                                    <>
                                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                                        Envoi...
                                                    </>
                                                ) : (
                                                    <>
                                                        <FaStar className="mr-2" />
                                                        Publier l'avis
                                                    </>
                                                )}
                                            </motion.button>
                                        </div>
                                    </form>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Reviews Section */}
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-white rounded-3xl shadow-xl p-8"
                        >
                            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
                                <div className="flex items-center space-x-4">
                                    <div className="relative">
                                        <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center">
                                            <FaStar className="text-3xl text-yellow-500" />
                                        </div>
                                        <div className="absolute -bottom-2 -right-2 bg-blue-600 text-white text-xs font-bold w-8 h-8 rounded-full flex items-center justify-center">
                                            {reviews.length}
                                        </div>
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-800">Avis clients</h2>
                                        <div className="flex items-center space-x-2">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <FaStar 
                                                    key={star}
                                                    className={`text-lg ${
                                                        star <= averageRating 
                                                            ? 'text-yellow-400' 
                                                            : 'text-gray-300'
                                                    }`}
                                                />
                                            ))}
                                            <span className="ml-2 text-gray-600">
                                                {averageRating.toFixed(1)} sur 5
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Rating Distribution Chart */}
                                <div className="md:w-1/2 space-y-2">
                                    {[5, 4, 3, 2, 1].map((rating) => {
                                        const count = reviews.filter(r => r.rating === rating).length;
                                        const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                                        
                                        return (
                                            <div key={rating} className="flex items-center">
                                                <div className="w-8 text-right mr-2">
                                                    <span className="text-gray-600 font-medium">{rating}</span>
                                                    <FaStar className="inline-block ml-1 text-yellow-400" />
                                                </div>
                                                <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                                                    <div 
                                                        className="h-full bg-yellow-400 rounded-full" 
                                                        style={{ width: `${percentage}%` }}
                                                    ></div>
                                                </div>
                                                <div className="w-10 text-right ml-2 text-sm text-gray-500">
                                                    {count}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {reviews.length === 0 ? (
                                <div className="text-center py-12">
                                    <div className="inline-block p-6 bg-gray-100 rounded-full mb-4">
                                        <FaRegStar className="text-4xl text-gray-400" />
                                    </div>
                                    <h3 className="text-xl font-medium text-gray-600 mb-2">
                                        Aucun avis pour le moment
                                    </h3>
                                    <p className="text-gray-500 max-w-md mx-auto mb-6">
                                        Soyez le premier à partager votre expérience avec ce produit!
                                    </p>
                                    <button
                                        onClick={() => setShowReviewForm(true)}
                                        className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-xl font-medium hover:from-yellow-600 hover:to-orange-600 transition-all"
                                    >
                                        Écrire un avis
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {reviews.map((review, index) => (
                                        <motion.div
                                            key={review.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                            className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-6 border border-gray-100 hover:border-blue-200 transition-colors"
                                        >
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md">
                                                        {review.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-semibold text-gray-800">
                                                            {review.user?.name || 'Utilisateur anonyme'}
                                                        </h4>
                                                        <div className="flex items-center space-x-1">
                                                            {[1, 2, 3, 4, 5].map((star) => (
                                                                <FaStar 
                                                                    key={star}
                                                                    className={`text-sm ${
                                                                        star <= review.rating 
                                                                            ? 'text-yellow-400' 
                                                                            : 'text-gray-300'
                                                                    }`}
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                                <span className="text-sm text-gray-500">
                                                    {new Date(review.created_at).toLocaleDateString('fr-FR', {
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric'
                                                    })}
                                                </span>
                                            </div>
                                            <p className="text-gray-700 leading-relaxed">{review.comment}</p>
                                            
                                            {/* Review Helpful */}
                                            <div className="flex justify-end mt-4">
                                                <button className="text-sm text-blue-600 hover:text-blue-800 flex items-center">
                                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"></path>
                                                    </svg>
                                                    Utile ({review.helpful_count || 0})
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Image Modal */}
            <AnimatePresence>
                {isImageModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4"
                        onClick={() => setIsImageModalOpen(false)}
                    >
                        <div className="absolute top-4 right-4 z-50">
                            <button 
                                onClick={() => setIsImageModalOpen(false)}
                                className="text-white hover:text-gray-300 text-3xl"
                            >
                                &times;
                            </button>
                        </div>
                        
                        <div className="relative w-full max-w-6xl h-full max-h-screen">
                            <motion.img
                                initial={{ scale: 0.9 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0.9 }}
                                src={`/storage/${productImages[selectedImage]}`}
                                alt={produit.nom}
                                className="max-w-full max-h-full object-contain mx-auto"
                                onClick={(e) => e.stopPropagation()}
                            />
                            
                            {productImages.length > 1 && (
                                <>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedImage(prev => (prev - 1 + productImages.length) % productImages.length);
                                        }}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-70 transition-all"
                                    >
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
                                        </svg>
                                    </button>
                                    
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedImage(prev => (prev + 1) % productImages.length);
                                        }}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-70 transition-all"
                                    >
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                                        </svg>
                                    </button>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </main>
    );
}