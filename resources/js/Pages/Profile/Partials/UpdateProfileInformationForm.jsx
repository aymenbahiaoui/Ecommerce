import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Transition } from '@headlessui/react';
import { Link, useForm, usePage } from '@inertiajs/react';

export default function UpdateProfileInformation({
    mustVerifyEmail,
    status,
    className = '',
}) {
    const user = usePage().props.auth.user;

    const { data, setData, patch, errors, processing, recentlySuccessful } =
        useForm({
            image: user.image,
            name: user.name,
            email: user.email,
            prenom: user.prenom,
            ville: user.ville,
            genre: user.genre,
        });

    const cities = [
        "Casablanca", "Rabat", "Marrakech", "Fes", "Tangier", "Agadir", "Meknes", "Oujda", "Kenitra", "Tetouan",
        "Safi", "El Jadida", "Beni Mellal", "Nador", "Taza", "Settat", "Khouribga", "Laayoune", "Guelmim", "Dakhla"
    ];

    const submit = (e) => {
        e.preventDefault();

        patch(route('profile.update'));
    };

    return (
        <section className={className}>
            <header>
                <h2 className="text-lg font-medium text-gray-900">
                    Profile Information
                </h2>

                <p className="mt-1 text-sm text-gray-600">
                    Update your account's profile information.
                </p>
            </header>

            <form onSubmit={submit} className="mt-6 space-y-6" >
                <div>
                    <InputLabel htmlFor="image" value="Name" />

                    <TextInput
                        id="image"
                        className="mt-1 block w-full"
                        // value={data.name}
                        onChange={(e) => setData('image', e.target.value)}
                        type="file"
                        isFocused
                        autoComplete="image"
                    />

                    <InputError className="mt-2" message={errors.name} />
                </div>
                <div>
                    <InputLabel htmlFor="name" value="Name" />

                    <TextInput
                        id="name"
                        className="mt-1 block w-full"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        
                        isFocused
                        autoComplete="name"
                    />

                    <InputError className="mt-2" message={errors.name} />
                </div>

                <div>
                    <InputLabel htmlFor="prenom" value="Prénom" />
                    <TextInput
                        id="prenom"
                        className="mt-1 block w-full"
                        value={data.prenom}
                        onChange={(e) => setData('prenom', e.target.value)}
                        
                        autoComplete="given-name"
                    />
                    <InputError className="mt-2" message={errors.prenom} />
                </div>

                <div>
                    <InputLabel htmlFor="email" value="Email" />

                    <TextInput
                        id="email"
                        type="email"
                        className="mt-1 block w-full"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        
                        autoComplete="username"
                    />

                    <InputError className="mt-2" message={errors.email} />
                </div>

                <div>
                    <InputLabel htmlFor="genre" value="Genre" />
                    <div className="flex gap-4 mt-2">
                        <label className="flex items-center gap-2">
                            <input type="radio" name="genre" value="1" checked={data.genre == '1'} onChange={(e) => setData('genre', e.target.value)}  /> Homme
                        </label>
                        <label className="flex items-center gap-2">
                            <input type="radio" name="genre" value="0" checked={data.genre == '0'} onChange={(e) => setData('genre', e.target.value)}  /> Femme
                        </label>
                    </div>
                    <InputError className="mt-2" message={errors.genre} />
                </div>

                <div>
                    <InputLabel htmlFor="ville" value="Ville" />
                    <select id="ville" name="ville" value={data.ville} onChange={(e) => setData('ville', e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-lg" >
                        <option value="">Sélectionner une ville</option>
                        {cities.map((city) => (
                            <option key={city} value={city}>{city}</option>
                        ))}
                    </select>
                    <InputError className="mt-2" message={errors.ville} />
                </div>

                <div className="flex items-center gap-4">
                    <PrimaryButton disabled={processing}>Save</PrimaryButton>

                    <Transition
                        show={recentlySuccessful}
                        enter="transition ease-in-out"
                        enterFrom="opacity-0"
                        leave="transition ease-in-out"
                        leaveTo="opacity-0"
                    >
                        <p className="text-sm text-gray-600">
                            Saved.
                        </p>
                    </Transition>
                </div>
            </form>
        </section>
    );
}
