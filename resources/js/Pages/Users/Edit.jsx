import Header from '@/Components/Header';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { Inertia } from '@inertiajs/inertia';
import { useState } from 'react';
import PrimaryButton from '@/Components/PrimaryButton';
import { useForm } from '@inertiajs/react';

const cities = [
    "Casablanca", "Rabat", "Marrakech", "Fes", "Tangier", "Agadir", "Meknes", "Oujda", "Kenitra", "Tetouan",
    "Safi", "El Jadida", "Beni Mellal", "Nador", "Taza", "Settat", "Khouribga", "Laayoune", "Guelmim", "Dakhla"
];

const roles = [
    { value: "responsable", label: "Responsable" },
    { value: "user", label: "User" },
];

export default function Edit({ user, oneuser }) {
    const { data, setData, post, errors, processing, reset } = useForm({
        name: oneuser.name || '',
        prenom: oneuser.prenom || '',
        role: oneuser.role || '',
        genre: oneuser.genre || '',
        ville: oneuser.ville || '',
        email: oneuser.email || '',
        image: null,
    });

    const [preview, setPreview] = useState(oneuser.image ? `/storage/${oneuser.image}` : null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setData('image', file);
        if (file) {
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append('name', data.name);
        formData.append('prenom', data.prenom);
        formData.append('role', data.role);
        formData.append('genre', data.genre);
        formData.append('ville', data.ville);
        formData.append('email', data.email);
        if (data.image) formData.append('image', data.image);
        formData.append('_method', 'PUT');

        Inertia.post(route('utilisateur.update', oneuser.id), formData, {
            onFinish: () => reset(),
            forceFormData: true,
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Edit User" />
            <div>
                <Header user={user} />
                <div className="w-full pt-10 flex justify-center">
                    <form onSubmit={handleSubmit} className="max-w-lg mx-auto gap-4 p-6 rounded-lg shadow-md">
                        <fieldset className="col-span-2 border border-gray-300 p-4 rounded-lg bg-white grid grid-cols-2 ">
                            <legend className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                {preview && (
                                    <div className="mt-4">
                                        <img src={preview} alt="Preview" className="w-32 h-32 object-cover rounded-full border" />
                                    </div>
                                )}
                            </legend>

                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Nom</label>
                                <input
                                    id="name"
                                    name="name"
                                    value={data.name}
                                    className="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                                    autoComplete="name"
                                    onChange={(e) => setData('name', e.target.value)}
                                />
                                {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                            </div>

                            <div>
                                <label htmlFor="prenom" className="block text-sm font-medium text-gray-700">Prénom</label>
                                <input
                                    id="prenom"
                                    name="prenom"
                                    value={data.prenom}
                                    className="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                                    autoComplete="given-name"
                                    onChange={(e) => setData('prenom', e.target.value)}
                                />
                                {errors.prenom && <p className="text-sm text-red-500">{errors.prenom}</p>}
                            </div>

                            <div className="col-span-2">
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    className="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                                    autoComplete="username"
                                    onChange={(e) => setData('email', e.target.value)}
                                />
                                {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
                            </div>

                            {user.role == 'admin' && (
                                <div className="col-span-2">
                                    <label htmlFor="role" className="block text-sm font-medium text-gray-700">Rôle</label>
                                    <select
                                        id="role"
                                        name="role"
                                        value={data.role}
                                        onChange={(e) => setData('role', e.target.value)}
                                        className="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                                    >
                                        <option value="">Sélectionner un rôle</option>
                                        {roles.map((role) => (
                                            <option key={role.value} value={role.value}>{role.label}</option>
                                        ))}
                                    </select>
                                    {errors.role && <p className="text-sm text-red-500">{errors.role}</p>}
                                </div>
                            )}

                            <div className="">
                                <label className="block text-sm font-medium text-gray-700">Genre</label>
                                <div className="flex gap-4 mt-2">
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="radio"
                                            name="genre"
                                            value="1"
                                            checked={data.genre == 1}
                                            onChange={(e) => setData('genre', e.target.value)}
                                        /> Homme
                                    </label>
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="radio"
                                            name="genre"
                                            value="0"
                                            checked={data.genre == 0}
                                            onChange={(e) => setData('genre', e.target.value)}
                                        /> Femme
                                    </label>
                                </div>
                                {errors.genre && <p className="text-sm text-red-500">{errors.genre}</p>}
                            </div>

                            <div className="">
                                <label htmlFor="ville" className="block text-sm font-medium text-gray-700">Ville</label>
                                <select
                                    id="ville"
                                    name="ville"
                                    value={data.ville}
                                    onChange={(e) => setData('ville', e.target.value)}
                                    className="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                                >
                                    <option value="">Sélectionner une ville</option>
                                    {cities.map((city) => (
                                        <option key={city} value={city}>{city}</option>
                                    ))}
                                </select>
                                {errors.ville && <p className="text-sm text-red-500">{errors.ville}</p>}
                            </div>

                            <div className="col-span-2">
                                <label htmlFor="image" className="block text-sm font-medium text-gray-700">Image</label>
                                <input
                                    id="image"
                                    type="file"
                                    name="image"
                                    className="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                                    onChange={handleImageChange}
                                />
                              
                                {errors.image && <p className="text-sm text-red-500">{errors.image}</p>}
                            </div>
                        </fieldset>

                        <div className="mt-6 flex items-center justify-end col-span-2">
                            <PrimaryButton type="submit" disabled={processing}>
                                {processing ? 'En cours...' : 'Modifier'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
