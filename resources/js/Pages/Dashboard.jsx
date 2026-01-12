import Header from '@/Components/Header';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, usePage } from '@inertiajs/react';
import Navbar from './Navbar';
import Home from './Home';
import AdminDashboard from './Admin/AdminDashboard';
import { useState } from 'react';
import Footer from './Footer';

export default function Dashboard({ 
    user, 
    auth, 
    categories, 
    produits, 
    cartCount = 0,
    wishlistCount = 0,
    isAdmin = false,
    stats,
    recentOrders,
    topProducts,
    monthlySales,
    categoryStats,
    userRegistrations
}) {
    const { cartCount: pageCartCount, wishlistCount: pageWishlistCount } = usePage().props;

    
    const [localCartCount, setLocalCartCount] = useState(cartCount || pageCartCount || 0);
    const [localWishlistCount, setLocalWishlistCount] = useState(wishlistCount || pageWishlistCount || 0);

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />
            <div className="min-h-screen bg-gray-50">
                
                {/* Admin/Responsable Header */}
                {(user.role === 'admin' || user.role === 'responsable') && (
                    <Header user={user} />
                )}

                {/* Navbar for normal users */}
                {user.role === 'user' && (
                    <Navbar 
                        auth={auth} 
                        cartCount={localCartCount} 
                        wishlistCount={localWishlistCount} 
                    />
                )}

                {/* Admin dashboard view */}
                {isAdmin ? (
                    <div>
                        {stats ? (
                            <AdminDashboard 
                                stats={stats}
                                recentOrders={recentOrders}
                                topProducts={topProducts}
                                monthlySales={monthlySales}
                                categoryStats={categoryStats}
                                userRegistrations={userRegistrations}
                            />
                        ) : (
                            <div className="text-center py-12">
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                                    Chargement du tableau de bord...
                                </h2>
                                <p className="text-gray-600">
                                    Veuillez patienter pendant que nous chargeons vos données.
                                </p>
                            </div>
                        )}
                    </div>
                ) : (
                    user.role === 'user' && (
                        <>
                            {/* Pass update functions to Home */}
                            <Home 
                                categories={categories} 
                                produits={produits} 
                                cartCount={localCartCount} 
                                wishlistCount={localWishlistCount}
                                auth={auth} 
                                updateCartCount={setLocalCartCount} 
                                updateWishlistCount={setLocalWishlistCount} 
                            />
                            <Footer/>
                        </>
                    )
                )}
            </div>
        </AuthenticatedLayout>
    );
}
