import Dropdown from '@/Components/Dropdown';
import { Link, usePage } from '@inertiajs/react';
import { Inertia } from '@inertiajs/inertia';
import {
    FaShoppingCart,
    FaUserCircle,
    FaSearch,
    FaHeart,
    FaBars,
    FaTimes
} from 'react-icons/fa';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar({ 
    cartCount: propCartCount, 
    wishlistCount: propWishlistCount, 
    auth: propAuth,
    onCartUpdate,
    onWishlistUpdate 
}) {
    const pageProps = usePage().props;
    const pageAuth = pageProps.auth;
    const pageCartCount = pageProps.cartCount;
    const pageWishlistCount = pageProps.wishlistCount;
    
    const auth = propAuth || pageAuth;
    const [localCartCount, setLocalCartCount] = useState(
        propCartCount !== undefined ? propCartCount : (pageCartCount || 0)
    );
    const [localWishlistCount, setLocalWishlistCount] = useState(
        propWishlistCount !== undefined ? propWishlistCount : (pageWishlistCount || 0)
    );

    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);

    useEffect(() => {
        if (propCartCount !== undefined) {
            setLocalCartCount(propCartCount);
        }
    }, [propCartCount]);

    useEffect(() => {
        if (propWishlistCount !== undefined) {
            setLocalWishlistCount(propWishlistCount);
        }
    }, [propWishlistCount]);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const toggleMobileMenu = () => {
        setMobileMenuOpen(!mobileMenuOpen);
        if (searchOpen) setSearchOpen(false);
    };

    const toggleSearch = () => {
        setSearchOpen(!searchOpen);
        if (mobileMenuOpen) setMobileMenuOpen(false);
    };

    const handleAuthGuard = (e, routeName) => {
        e.preventDefault();
        if (!auth.user) {
            Inertia.visit(route('login'));
        } else {
            Inertia.visit(routeName);
        }
    };

    const updateCartCount = (newCount) => {
        setLocalCartCount(newCount);
        if (onCartUpdate) onCartUpdate(newCount);
    };

    const updateWishlistCount = (newCount) => {
        setLocalWishlistCount(newCount);
        if (onWishlistUpdate) onWishlistUpdate(newCount);
    };

    return (
        <>
            <nav className={`w-full ${isScrolled ? 'bg-white shadow-lg py-2' : 'bg-white/90 backdrop-blur-sm py-3'} sticky top-0 z-50 transition-all duration-300`}>
                <div className="container mx-auto px-4">
                    <div className="flex items-center justify-between">
                        <Link href="/" className="flex items-center">
                            <motion.div
                                whileHover={{ scale: 1.05 }}
                                className="font-bold text-2xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
                            >
                                ShopElegance
                            </motion.div>
                        </Link>

                        <div className="hidden lg:flex items-center space-x-8">
                            <div className="flex space-x-6">
                                <Link href="/" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Accueil</Link>
                                <Link href="/boutique" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Boutique</Link>
                                <Link href="/contact" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Contact</Link>
                            </div>
                        </div>

                        <div className="flex items-center space-x-4 lg:space-x-6">
                            <button
                                onClick={toggleSearch}
                                className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                                aria-label="Search"
                            >
                                <FaSearch className="text-lg" />
                            </button>

                            <a
                                href="#"
                                onClick={(e) => handleAuthGuard(e, "/wishlist")}
                                className="p-2 text-gray-600 hover:text-red-500 transition-colors relative"
                                aria-label="Wishlist"
                            >
                                <FaHeart className="text-lg" />
                                {auth.user && localWishlistCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                                        {localWishlistCount}
                                    </span>
                                )}
                            </a>

                            <a
                                href="#"
                                onClick={(e) => handleAuthGuard(e, "/panier")}
                                className="p-2 text-gray-600 hover:text-blue-600 transition-colors relative"
                                aria-label="Cart"
                            >
                                <FaShoppingCart className="text-lg" />
                                {auth.user && localCartCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                                        {localCartCount}
                                    </span>
                                )}
                            </a>

                            {auth.user ? (
                                <Dropdown>
                                    <Dropdown.Trigger>
                                        <button className="flex items-center space-x-1 focus:outline-none">
                                            <FaUserCircle className="text-2xl text-gray-600 hover:text-blue-600 transition-colors" />
                                            <span className="hidden lg:inline text-gray-700 font-medium">
                                                {auth.user.name.split(' ')[0]}
                                            </span>
                                        </button>
                                    </Dropdown.Trigger>
                                    <Dropdown.Content>
                                        <Dropdown.Link href={route('profile.edit')}>Mon Profil</Dropdown.Link>
                                        <Dropdown.Link
                                            href={route('logout')}
                                            method="post"
                                            as="button"
                                            className="text-red-600"
                                        >
                                            Déconnexion
                                        </Dropdown.Link>
                                    </Dropdown.Content>
                                </Dropdown>
                            ) : (
                                <div className="hidden lg:flex items-center space-x-4">
                                    <Link href={route('login')} className="px-4 py-2 text-gray-700 hover:text-blue-600 font-medium transition-colors">Connexion</Link>
                                    <Link href={route('register')} className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all shadow-md">Inscription</Link>
                                </div>
                            )}

                            <button
                                onClick={toggleMobileMenu}
                                className="lg:hidden p-2 text-gray-600 hover:text-blue-600 transition-colors"
                                aria-label="Menu"
                            >
                                {mobileMenuOpen ? <FaTimes className="text-xl" /> : <FaBars className="text-xl" />}
                            </button>
                        </div>
                    </div>

                    <AnimatePresence>
                        {searchOpen && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-4 overflow-hidden"
                            >
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="Rechercher des produits..."
                                        className="w-full py-3 px-4 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    />
                                    <button className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-blue-600">
                                        <FaSearch className="text-lg" />
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <AnimatePresence>
                    {mobileMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="lg:hidden bg-white border-t border-gray-200 overflow-hidden"
                        >
                            <div className="container mx-auto px-4 py-4">
                                <div className="flex flex-col space-y-4">
                                    <Link href="/" onClick={toggleMobileMenu} className="py-2 text-gray-700 hover:text-blue-600 font-medium border-b">Accueil</Link>
                                    <Link href="/boutique" onClick={toggleMobileMenu} className="py-2 text-gray-700 hover:text-blue-600 font-medium border-b">Boutique</Link>
                                    <Link href="/contact" onClick={toggleMobileMenu} className="py-2 text-gray-700 hover:text-blue-600 font-medium border-b">Contact</Link>

                                    {!auth.user && (
                                        <div className="pt-4 flex flex-col space-y-3">
                                            <Link
                                                href={route('login')}
                                                onClick={toggleMobileMenu}
                                                className="w-full py-2 px-4 text-center bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200"
                                            >
                                                Connexion
                                            </Link>
                                            <Link
                                                href={route('register')}
                                                onClick={toggleMobileMenu}
                                                className="w-full py-2 px-4 text-center bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-purple-700"
                                            >
                                                Inscription
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </nav>
        </>
    );
}