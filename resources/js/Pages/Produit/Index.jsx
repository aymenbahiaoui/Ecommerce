import Header from '@/Components/Header';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { Inertia } from '@inertiajs/inertia';
import { useState } from 'react';

export default function Index({ user, produits, add , del ,edit}) {
    const deletepro = (proId) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
            Inertia.delete(route('produit.destroy', proId));
        }
    };

    const showpro = (proId) => {
        Inertia.get(route('produit.show', proId));
    };

    const editpro = (proId) => {
        Inertia.get(route('produit.edit', proId));
    };

    const addProduit = () => {
        Inertia.get(route('produit.create'));
    };

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />
            <div className="min-h-screen bg-gray-100 ">
                <Header user={user} />

                <div className="max-w-6xl mx-auto  rounded-lg p-6">
                {add && <div className="bg-green-500 text-white p-3 rounded mb-4 text-center">{add}</div>}
            {del && <div className="bg-red-500 text-white p-3 rounded mb-4 text-center">{del}</div>}
            {edit && <div className="bg-blue-500 text-white p-3 rounded mb-4 text-center">{edit}</div>}

                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-xl font-semibold text-gray-800">Liste des produits</h1>
                        <button
                            onClick={addProduit}
                            className="bg-blue-500 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-600 transition"
                        >
                            + Ajouter un produit
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse bg-white shadow-md rounded-lg overflow-hidden">
                            <thead className="bg-blue-500 text-white">
                                <tr>
                                    <th className="px-6 py-3 text-left text-sm font-semibold">Image</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold">Nom</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold">Catégorie</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold">Stock</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold">descreption</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold">Prix</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {produits.map((pro) => (
                                    <tr className="border-t hover:bg-gray-50" key={pro.id}>
                                        <td className="px-6 py-4">
                                            <img
                                                src={`storage/${pro.image}`}
                                                alt={pro.nom}
                                                className="w-12 h-12 object-cover rounded-md border"
                                            />
                                        </td>
                                        <td className="px-6 py-4 text-gray-800">{pro.nom}</td>
                                        <td className="px-6 py-4 text-gray-800">
                                            {pro.categorie ? pro.categorie.nom : 'Introuvable'}
                                        </td>
                                        <td className="px-6 py-4 text-gray-800">{pro.stock}</td>
                                        <td className="px-6 py-4 text-gray-800">{pro.description}</td>
                                        <td className="px-6 py-4 text-gray-800">{pro.prix}</td>
                                        <td className="px-6 py-4 text-gray-800">
                                            <button
                                                onClick={() => showpro(pro.id)}
                                                className="text-blue-500 hover:text-blue-700 mr-3"
                                            >
                                                Afficher
                                            </button>
                                            {user.role === "admin" && (
                                                <>
                                                    <button
                                                        onClick={() => editpro(pro.id)}
                                                        className="text-yellow-500 hover:text-yellow-700 mr-3"
                                                    >
                                                        Éditer
                                                    </button>
                                                    <button
                                                        onClick={() => deletepro(pro.id)}
                                                        className="text-red-500 hover:text-red-700"
                                                    >
                                                        Supprimer
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
