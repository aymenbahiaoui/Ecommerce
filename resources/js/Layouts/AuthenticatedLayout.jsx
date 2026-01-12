import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import { Link, usePage } from '@inertiajs/react';
import { 
    FaTachometerAlt, 
    FaUsers, 
    FaThList, 
    FaBox, 
    FaShoppingCart, 
    FaHome, 
    FaUser, 
    FaCog, 
    FaSignOutAlt,
    FaTimes,
    FaBars
} from 'react-icons/fa';
import { useState } from 'react';

export default function AuthenticatedLayout({ header, children }) {
    const user = usePage().props.auth.user;
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const menuItems = [
        { href: '/dashboard', icon: FaTachometerAlt, label: 'Dashboard' },
        { href: '/utilisateur', icon: FaUsers, label: 'Utilisateurs' },
        { href: '/categorie', icon: FaThList, label: 'Catégories' },
        { href: '/produit', icon: FaBox, label: 'Produits' },
        { href: '/panier', icon: FaShoppingCart, label: 'Panier' },
        { href: '/boutique', icon: FaHome, label: 'Boutique' },
    ];

    return (
        <div className="flex min-h-screen bg-gray-50">
            {isSidebarOpen && (
                <div 
                    className="fixed inset-0 z-20 bg-black/50 lg:hidden" 
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {(user.role === 'admin' || user.role === 'responsable') && (
                <aside className={`fixed lg:sticky top-0 left-0 z-30 h-screen w-64 bg-blue-600 text-white border-r border-blue-700 p-4 overflow-y-auto transition-all duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
                    <div className="flex items-center justify-between mb-6">
                        <Link href="/" className="flex items-center">
                            <ApplicationLogo className="h-8 w-auto text-white" />
                            <span className="ml-2 text-xl font-semibold">Admin Panel</span>
                        </Link>
                        <button 
                            onClick={() => setIsSidebarOpen(false)}
                            className="lg:hidden text-white hover:text-blue-200"
                        >
                            <FaTimes />
                        </button>
                    </div>

                    <div className="flex items-center space-x-3 mb-6 p-3 bg-blue-700/30 rounded-lg">
                        <div className="flex-shrink-0">
                            <img 
                                src={`/users/${user.image}`} 
                                alt={user.name}
                                className="h-10 w-10 rounded-full border-2 border-white"
                            />
                        </div>
                        <div>
                            <div className="text-sm font-medium">{user.name}</div>
                            <div className="text-xs text-blue-100 capitalize">{user.role}</div>
                        </div>
                    </div>

                    <nav className="space-y-1 mb-4">
                        {menuItems.map((item) => (
                            <Link 
                                key={item.href} 
                                href={item.href} 
                                className="flex items-center px-3 py-2.5 rounded-lg hover:bg-blue-500/50 text-white transition-colors duration-200"
                                activeClassName="bg-blue-500/30 font-semibold"
                            >
                                <item.icon className="mr-3 text-blue-200" />
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </nav>

                    <div className="mt-auto space-y-1 border-t border-blue-700/50 pt-4">
                        <Link 
                            href={route('profile.edit')} 
                            className="flex items-center px-3 py-2.5 rounded-lg hover:bg-blue-500/50 text-white transition-colors duration-200"
                        >
                            <FaCog className="mr-3 text-blue-200" />
                            <span>Paramètres</span>
                        </Link>
                        <Dropdown>
                            <Dropdown.Link 
                                href={route('logout')} 
                                method="post" 
                                as="button" 
                                className="flex items-center w-full px-3 py-2.5 rounded-lg text-red-200 hover:bg-red-500/20 transition-colors duration-200"
                            >
                                <FaSignOutAlt className="mr-3" />
                                <span>Déconnexion</span>
                            </Dropdown.Link>
                        </Dropdown>
                    </div>
                </aside>
            )}

            <div className="flex-1 flex flex-col min-w-0">
                {(user.role === 'admin' || user.role === 'responsable') && (
                    <div className="lg:hidden flex items-center justify-between p-3 bg-blue-600 text-white">
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="p-2 rounded-md hover:bg-blue-500/50"
                        >
                            <FaBars className="h-5 w-5" />
                        </button>
                        <Link href="/" className="flex items-center">
                            <ApplicationLogo className="h-6 w-auto text-white" />
                        </Link>
                        <div className="w-10"></div> 
                    </div>
                )}

                {header && (
                    <header className="bg-white shadow-sm">
                        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
                            {header}
                        </div>
                    </header>
                )}

                <main className="flex-1 overflow-hidden">
                    <div className="">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}