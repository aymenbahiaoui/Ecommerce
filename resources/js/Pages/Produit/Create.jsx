import Header from '@/Components/Header';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';

export default function Index({ user, categories }) {
    const { data, setData, post, errors } = useForm({
        nom: '',
        description: '',
        prix: '',
        stock: '',
        categorie_id: '',
        image: null,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('produit.store'), {
            forceFormData: true,
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Ajouter Produit" />
            <Header user={user} />
            <div className="w-full pt-10 flex justify-center flex-col items-center">
                <h1 className="text-2xl font-bold">Ajouter un produit</h1>
                <form onSubmit={submit} className="max-w-md bg-white p-6 rounded-lg shadow-md w-full space-y-4">
                    <div>
                        <label className="block font-semibold">Nom</label>
                        <input type="text" value={data.nom} onChange={(e) => setData('nom', e.target.value)} className="w-full p-2 border rounded" />
                        {errors.nom && <p className="text-red-500 text-sm">{errors.nom}</p>}
                    </div>
                    <div>
                        <label className="block font-semibold">Description</label>
                        <textarea value={data.description} onChange={(e) => setData('description', e.target.value)} className="w-full p-2 border rounded"></textarea>
                        {errors.description && <p className="text-red-500 text-sm">{errors.description}</p>}
                    </div>
                    <div>
                        <label className="block font-semibold">Prix</label>
                        <input type="number" value={data.prix} onChange={(e) => setData('prix', e.target.value)} className="w-full p-2 border rounded" />
                        {errors.prix && <p className="text-red-500 text-sm">{errors.prix}</p>}
                    </div>
                    <div>
                        <label className="block font-semibold">Stock</label>
                        <input type="number" value={data.stock} onChange={(e) => setData('stock', e.target.value)} className="w-full p-2 border rounded" />
                        {errors.stock && <p className="text-red-500 text-sm">{errors.stock}</p>}
                    </div>
                    <div>
                        <label className="block font-semibold">Catégorie</label>
                        <select value={data.categorie_id} onChange={(e) => setData('categorie_id', e.target.value)} className="w-full p-2 border rounded">
                            <option value="">Sélectionner une catégorie</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>{cat.nom}</option>
                            ))}
                        </select>
                        {errors.categorie_id && <p className="text-red-500 text-sm">{errors.categorie_id}</p>}
                    </div>
                    <div>
                        <label className="block font-semibold">Image</label>
                        <input type="file" onChange={(e) => setData('image', e.target.files[0])} className="w-full p-2 border rounded" />
                        {errors.image && <p className="text-red-500 text-sm">{errors.image}</p>}
                    </div>
                    <button type="submit" className="w-full bg-blue-500 text-white py-2 rounded">Ajouter</button>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
