import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import Home from './Home';
// import Footer from './Footer';:
import Contact from './Contact';
import Footer from './Footer';
import Navbar from './Navbar';

export default function Welcome({ auth, categories, produits }) {
   

    return (
        <main className="bg-gray-50">
            <Navbar/>
            <Home produits={produits} categories={categories} auth={auth} />
            <Footer/>

        </main>
    );
}
