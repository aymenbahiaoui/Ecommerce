import Header from '@/Components/Header';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Inertia } from '@inertiajs/inertia';
import { useState } from 'react';

export default function Index({ user, categories, produit }) {
    const { data, setData, post, errors, processing, reset } = useForm({
        nom: produit.nom || '',
        description: produit.description || '',
        prix: produit.prix || '',
        stock: produit.stock || '',
        categorie_id: produit.categorie_id || '',
        image: null,
    });

    const [preview, setPreview] = useState(produit.image ? `/storage/${produit.image}` : null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setData('image', file);
        if (file) {
            setPreview(URL.createObjectURL(file));
        }
    };

    const submit = (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('nom', data.nom);
        formData.append('description', data.description);
        formData.append('prix', data.prix);
        formData.append('stock', data.stock);
        formData.append('categorie_id', data.categorie_id);
        if (data.image) formData.append('image', data.image);
        formData.append('_method', 'PUT'); 

        Inertia.post(route('produit.update', produit.id), formData, { onFinish: reset });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Modifier Produit" />
            <Header user={user} />
            <div className="w-full pt-10 flex justify-center flex-col items-center">
                <h1 className="text-2xl font-bold">Modifier un produit</h1>
                <form onSubmit={submit} className="max-w-md bg-white p-6 rounded-lg shadow-md w-full space-y-4">
                    <div>
                        <label className="block font-semibold">Nom</label>
                        <input
                            type="text"
                            value={data.nom}
                            onChange={(e) => setData('nom', e.target.value)}
                            className="w-full p-2 border rounded"
                        />
                        {errors.nom && <p className="text-red-500 text-sm">{errors.nom}</p>}
                    </div>
                    <div>
                        <label className="block font-semibold">Description</label>
                        <textarea
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            className="w-full p-2 border rounded"
                        ></textarea>
                        {errors.description && <p className="text-red-500 text-sm">{errors.description}</p>}
                    </div>
                    <div>
                        <label className="block font-semibold">Prix</label>
                        <input
                            type="number"
                            value={data.prix}
                            onChange={(e) => setData('prix', e.target.value)}
                            className="w-full p-2 border rounded"
                        />
                        {errors.prix && <p className="text-red-500 text-sm">{errors.prix}</p>}
                    </div>
                    <div>
                        <label className="block font-semibold">Stock</label>
                        <input
                            type="number"
                            value={data.stock}
                            onChange={(e) => setData('stock', e.target.value)}
                            className="w-full p-2 border rounded"
                        />
                        {errors.stock && <p className="text-red-500 text-sm">{errors.stock}</p>}
                    </div>
                    <div>
                        <label className="block font-semibold">Catégorie</label>
                        <select
                            value={data.categorie_id}
                            onChange={(e) => setData('categorie_id', e.target.value)}
                            className="w-full p-2 border rounded"
                        >
                            <option value="">Sélectionner une catégorie</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.nom}
                                </option>
                            ))}
                        </select>
                        {errors.categorie_id && <p className="text-red-500 text-sm">{errors.categorie_id}</p>}
                    </div>
                    <div>
                        <label className="block font-semibold">Image</label>
                        {preview && (
                            <img src={preview} alt="Prévisualisation" className="w-full h-32 object-cover mb-2" />
                        )}
                        <input
                            type="file"
                            onChange={handleImageChange}
                            className="w-full p-2 border rounded"
                        />
                        {errors.image && <p className="text-red-500 text-sm">{errors.image}</p>}
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-blue-500 text-white py-2 rounded"
                        disabled={processing}
                    >
                        {processing ? 'Modification en cours...' : 'Modifier'}
                    </button>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
