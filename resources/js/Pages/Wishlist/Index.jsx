import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, usePage } from '@inertiajs/react';
import { FaHeart, FaTrash, FaShoppingCart } from 'react-icons/fa';
import { motion } from 'framer-motion';
import Navbar from '../Navbar';
import { useState } from 'react';

export default function WishlistIndex({ auth, wishlistItems }) {
    const { cartCount: initialCartCount, wishlistCount: initialWishlistCount } = usePage().props;
    
    const [localCartCount, setLocalCartCount] = useState(initialCartCount || 0);
    const [localWishlistCount, setLocalWishlistCount] = useState(initialWishlistCount || 0);

    return (
        <AuthenticatedLayout
            user={auth.user}
        >
           <Navbar auth={auth} cartCount={localCartCount} wishlistCount={localWishlistCount} />

            <div className="mt-5">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            {wishlistItems.length === 0 ? (
                                <div className="text-center py-12">
                                    <FaHeart className="mx-auto text-4xl text-gray-300 mb-4" />
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                                        Votre liste d'envies est vide
                                    </h3>
                                    <p className="text-gray-500 mb-6">
                                        Ajoutez des produits à votre liste d'envies pour les retrouver ici
                                    </p>
                                    <a
                                        href="/boutique"
                                        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                    >
                                        Découvrir nos produits
                                    </a>
                                </div>
                            ) : (
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900 mb-6">
                                        {wishlistItems.length} produit{wishlistItems.length > 1 ? 's' : ''} dans votre liste d'envies
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {wishlistItems.map((item, index) => (
                                            <motion.div
                                                key={item.id}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: index * 0.1 }}
                                                className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                                            >
                                                {item.produit && (
                                                    <>
                                                        <div className="aspect-w-16 aspect-h-9 bg-gray-200">
                                                            {item.produit.image && (
                                                                <img
                                                                    src={`/storage/${item.produit.image}`}
                                                                    alt={item.produit.nom}
                                                                    className="w-full h-48 object-cover"
                                                                />
                                                            )}
                                                        </div>
                                                        <div className="p-4">
                                                            <h4 className="font-medium text-gray-900 mb-2">
                                                                {item.produit.nom}
                                                            </h4>
                                                            <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                                                                {item.produit.description}
                                                            </p>
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-lg font-bold text-blue-600">
                                                                    {item.produit.prix}€
                                                                </span>
                                                                <div className="flex space-x-2">
                                                                    <button
                                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                                                                        title="Ajouter au panier"
                                                                    >
                                                                        <FaShoppingCart className="text-sm" />
                                                                    </button>
                                                                    <button
                                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
                                                                        title="Retirer de la liste"
                                                                    >
                                                                        <FaTrash className="text-sm" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </>
                                                )}
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
