import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

const cities = [
    "Casablanca", "Rabat", "Marrakech", "Fes", "Tangier", "Agadir", "Meknes", "Oujda", "Kenitra", "Tetouan",
    "Safi", "El Jadida", "Beni Mellal", "Nador", "Taza", "Settat", "Khouribga", "Laayoune", "Guelmim", "Dakhla"
];

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        prenom: '',
        email: '',
        password: '',
        password_confirmation: '',
        genre: '',
        ville: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Register" />

            <form onSubmit={submit} className="max-w-lg mx-auto grid grid-cols-2 gap-2 bg-white  rounded-lg">
                    <div>
                        <InputLabel htmlFor="name" value="Nom" />
                        <TextInput id="name" name="name" value={data.name} className="mt-1 block w-full" autoComplete="name" onChange={(e) => setData('name', e.target.value)} required />
                        <InputError message={errors.name} className="mt-2" />
                    </div>
                    <div>
                        <InputLabel htmlFor="prenom" value="Prénom" />
                        <TextInput id="prenom" name="prenom" value={data.prenom} className="mt-1 block w-full" autoComplete="given-name" onChange={(e) => setData('prenom', e.target.value)} required />
                        <InputError message={errors.prenom} className="mt-2" />
                    </div>

                <div className="col-span-2">
                    <InputLabel htmlFor="email" value="Email" />
                    <TextInput id="email" type="email" name="email" value={data.email} className="mt-1 block w-full" autoComplete="username" onChange={(e) => setData('email', e.target.value)} required />
                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div className="">
                    <InputLabel htmlFor="genre" value="Genre" />
                    <div className="flex gap-4 mt-2">
                        <label className="flex items-center gap-2">
                            <input type="radio" name="genre" value="1" onChange={(e) => setData('genre', e.target.value)} required /> Homme
                        </label>
                        <label className="flex items-center gap-2">
                            <input type="radio" name="genre" value="0" onChange={(e) => setData('genre', e.target.value)} required /> Femme
                        </label>
                    </div>
                    <InputError message={errors.genre} className="mt-2" />
                </div>

                <div className="">
                    <InputLabel htmlFor="ville" value="Ville" />
                    <select id="ville" name="ville" value={data.ville} onChange={(e) => setData('ville', e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-lg" required>
                        <option value="">Sélectionner une ville</option>
                        {cities.map((city) => (
                            <option key={city} value={city}>{city}</option>
                        ))}
                    </select>
                    <InputError message={errors.ville} className="mt-2" />
                </div>

                <div className="">
                    <InputLabel htmlFor="password" value="Mot de passe" />
                    <TextInput id="password" type="password" name="password" value={data.password} className="mt-1 block w-full" autoComplete="new-password" onChange={(e) => setData('password', e.target.value)} required />
                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div className="">
                    <InputLabel htmlFor="password_confirmation" value="Confirmer le mot de passe" />
                    <TextInput id="password_confirmation" type="password" name="password_confirmation" value={data.password_confirmation} className="mt-1 block w-full" autoComplete="new-password" onChange={(e) => setData('password_confirmation', e.target.value)} required />
                    <InputError message={errors.password_confirmation} className="mt-2" />
                </div>

                <div className="mt-6 flex items-center justify-between col-span-2">
                    <Link href={route('login')} className="text-sm text-gray-600 hover:text-gray-900 underline">
                        Déjà inscrit ?
                    </Link>
                    <PrimaryButton className="ms-4" disabled={processing}>
                        S'inscrire
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}
