import Header from '@/Components/Header';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { Inertia } from '@inertiajs/inertia';
import { useState, useRef } from 'react';
import { FaEdit, FaTrash, FaArrowLeft, FaImage, FaSave, FaTimes } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

export default function Edit({ user, produit = [], cat = {} }) {
    const [image, setImage] = useState(null);
    const [previewImage, setPreviewImage] = useState(null);
    const [nom, setNom] = useState(produit.nom || "");
    const [description, setDescription] = useState(produit.description || "");
    const [prix, setPrix] = useState(produit.prix || "");
    const [stock, setStock] = useState(produit.stock || "");
    const [isEditing, setIsEditing] = useState(false);
    const fileInputRef = useRef(null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setPreviewImage(URL.createObjectURL(file));
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current.click();
    };

    const submit = (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('nom', nom);
        formData.append('description', description);
        formData.append('prix', prix);
        formData.append('stock', stock);
        if (image) formData.append('image', image);
        formData.append('_method', 'PUT');
    
        Inertia.post(route('produit.update', produit.id), formData, {
            onSuccess: () => {
                setIsEditing(false);
                if (previewImage) {
                    URL.revokeObjectURL(previewImage);
                    setPreviewImage(null);
                }
            }
        });
    };

    const deleteProduit = () => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
            Inertia.delete(route('produit.destroy', produit.id));
        }
    };

    const toggleEditMode = () => {
        setIsEditing(!isEditing);
        if (!isEditing) {
            setNom(produit.nom);
            setDescription(produit.description);
            setPrix(produit.prix);
            setStock(produit.stock);
            setPreviewImage(null);
            setImage(null);
        }
    };

    const cancelEdit = () => {
        setIsEditing(false);
        if (previewImage) {
            URL.revokeObjectURL(previewImage);
            setPreviewImage(null);
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title={`${isEditing ? 'Modifier' : 'Voir'} Produit`} />
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
                <Header user={user} />
                
                <div className="container mx-auto px-4 py-12">
                    {/* Back Button */}
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="mb-8"
                    >
                        <a
                            href={route("produit.index")}
                            className="inline-flex items-center text-blue-600 hover:text-blue-800 transition-colors font-medium"
                        >
                            <FaArrowLeft className="mr-2" />
                            Retour aux produits
                        </a>
                    </motion.div>

                    {/* Product Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-3xl shadow-xl overflow-hidden"
                    >
                        <div className="flex flex-col lg:flex-row">
                            {/* Image Section */}
                            <div className="lg:w-1/2 relative group">
                                {previewImage ? (
                                    <img
                                        src={previewImage}
                                        alt="Preview"
                                        className="w-full h-96 lg:h-full object-cover"
                                    />
                                ) : (
                                    <img
                                        src={`/storage/${produit.image}`}
                                        alt={produit.nom}
                                        className="w-full h-96 lg:h-full object-cover"
                                    />
                                )}
                                
                                {isEditing && (
                                    <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                                        <button
                                            onClick={triggerFileInput}
                                            className="px-6 py-3 bg-white text-blue-600 rounded-full font-semibold flex items-center hover:bg-blue-50 transition-colors"
                                        >
                                            <FaImage className="mr-2" />
                                            Changer l'image
                                        </button>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleImageChange}
                                            className="hidden"
                                            accept="image/*"
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Details Section */}
                            <div className="lg:w-1/2 p-8 flex flex-col">
                                {isEditing ? (
                                    <form onSubmit={submit} className="space-y-6">
                                        <div>
                                            <label className="block text-gray-700 font-medium mb-2">Nom</label>
                                            <input
                                                type="text"
                                                value={nom}
                                                onChange={(e) => setNom(e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-gray-700 font-medium mb-2">Description</label>
                                            <textarea
                                                value={description}
                                                onChange={(e) => setDescription(e.target.value)}
                                                rows="4"
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-gray-700 font-medium mb-2">Prix (dh)</label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={prix}
                                                    onChange={(e) => setPrix(e.target.value)}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-gray-700 font-medium mb-2">Stock</label>
                                                <input
                                                    type="number"
                                                    value={stock}
                                                    onChange={(e) => setStock(e.target.value)}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="flex justify-end space-x-4 pt-4">
                                            <button
                                                type="button"
                                                onClick={cancelEdit}
                                                className="px-6 py-3 bg-gray-500 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors flex items-center"
                                            >
                                                <FaTimes className="mr-2" />
                                                Annuler
                                            </button>
                                            <button
                                                type="submit"
                                                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center"
                                            >
                                                <FaSave className="mr-2" />
                                                Enregistrer
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <>
                                        <div className="flex-1 space-y-4">
                                            <h1 className="text-3xl font-bold text-gray-900">{produit.nom}</h1>
                                            
                                            {produit.categorie && (
                                                <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                                                    {produit.categorie.nom}
                                                </span>
                                            )}

                                            <p className="text-gray-700 text-lg leading-relaxed">
                                                {produit.description || "Aucune description disponible."}
                                            </p>

                                            <div className="flex items-center justify-between pt-4">
                                                <span className="text-2xl font-bold text-green-600">
                                                    {parseFloat(produit.prix).toLocaleString("fr-FR", {
                                                        minimumFractionDigits: 2,
                                                    })} dh
                                                </span>
                                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                                    produit.stock > 10 
                                                        ? 'bg-green-100 text-green-800' 
                                                        : produit.stock > 0 
                                                            ? 'bg-yellow-100 text-yellow-800' 
                                                            : 'bg-red-100 text-red-800'
                                                }`}>
                                                    Stock: {produit.stock}
                                                </span>
                                            </div>
                                        </div>

                                        {user.role === "admin" && (
                                            <div className="flex justify-end space-x-4 pt-6">
                                                <motion.button
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={toggleEditMode}
                                                    className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center"
                                                >
                                                    <FaEdit className="mr-2" />
                                                    Modifier
                                                </motion.button>
                                                <motion.button
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={deleteProduit}
                                                    className="px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors flex items-center"
                                                >
                                                    <FaTrash className="mr-2" />
                                                    Supprimer
                                                </motion.button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}