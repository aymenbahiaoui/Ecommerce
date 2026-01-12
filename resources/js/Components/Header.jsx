import { FaBox, FaEnvelope, FaShoppingCart, FaTachometerAlt, FaThList, FaUser, FaUsers, FaTimes } from "react-icons/fa";
import ApplicationLogo from "./ApplicationLogo";
import { Link } from "@inertiajs/react";
import Dropdown from "./Dropdown";
import { useState } from "react";

export default function Header({ user }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <header className="bg-gradient-to-r from-blue-700 to-blue-900 p-1 flex justify-end items-center max-sm:justify-between relative">
            <div className="text-3xl hidden max-sm:block text-white ml-3 cursor-pointer" onClick={() => setIsOpen(true)}>
                &#9776;
            </div>
            <a href="/profile" className="flex items-center bg-white px-1 rounded-full">
                <img
                    src={`users/${user.image}`}
                    alt={user.name}
                    className="w-12 h-12 rounded-full border-2 border-white shadow-md mr-4 transition transform duration-300"
                />
                <button type="button" className="inline-flex items-center text-gray-700 text-sm font-semibold py-2 px-1">
                    {user.genre == "1" ? 'Mr' : 'Mme'} {user.name}
                </button>
            </a>

            {/* Navigation Responsive */}
            <nav className={`fixed top-0 left-0 h-screen w-64 bg-gradient-to-b from-blue-700 to-blue-900 text-white shadow-lg flex flex-col items-center p-4 overflow-y-auto transform transition-transform duration-300 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
                {/* Bouton Fermer */}
                <button className="absolute top-4 right-4 text-white text-2xl" onClick={() => setIsOpen(false)}>
                    <FaTimes />
                </button>

                <div className="mb-6">
                    <Link href="/">
                        <ApplicationLogo className="block h-10 w-auto text-white" />
                    </Link>
                </div>

                <div className="flex flex-col w-full">
                    <Link href="/dashboard" className="flex items-center px-4 py-3 rounded-lg transition-all duration-300 hover:bg-blue-600 hover:scale-105">
                        <FaTachometerAlt className="mr-3" /> Dashboard
                    </Link>
                    <Link href="#" className="flex items-center px-4 py-3 rounded-lg transition-all duration-300 hover:bg-blue-600 hover:scale-105">
                        <FaUser className="mr-3" /> Profile
                    </Link>
                    <Link href="#" className="flex items-center px-4 py-3 rounded-lg transition-all duration-300 hover:bg-blue-600 hover:scale-105">
                        <FaEnvelope className="mr-3" /> Contact
                    </Link>

                    {user.role === 'admin' || user.role === "responsable" ? (
                        <>
                            <Link href="/utilisateur" className="flex items-center px-4 py-3 rounded-lg transition-all duration-300 hover:bg-blue-600 hover:scale-105">
                                <FaUsers className="mr-3" /> Utilisateurs
                            </Link>
                            <Link href="/categorie" className="flex items-center px-4 py-3 rounded-lg transition-all duration-300 hover:bg-blue-600 hover:scale-105">
                                <FaThList className="mr-3" /> Catégories
                            </Link>
                            <Link href="/produit" className="flex items-center px-4 py-3 rounded-lg transition-all duration-300 hover:bg-blue-600 hover:scale-105">
                                <FaBox className="mr-3" /> Produits
                            </Link>
                        </>
                    ) : null}

                    <Link href="/" className="flex items-center px-4 py-3 rounded-lg transition-all duration-300 hover:bg-blue-600 hover:scale-105">
                        <FaShoppingCart className="mr-3" /> Command
                    </Link>
                </div>

                <div className="mt-auto">
                    <Dropdown>
                        <Dropdown.Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-all duration-300"
                        >
                            Log Out
                        </Dropdown.Link>
                    </Dropdown>
                </div>
            </nav>
        </header>
    );
}
