import Header from '@/Components/Header';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { Inertia } from '@inertiajs/inertia';
import { useState } from 'react';

export default function Index({ user, categories,cat }) {
    const [image, setImage] = useState(null);  
    const [nom, setNom] = useState(cat?.nom || '');

    
    const submit = (e) => {
        e.preventDefault();

        
        const formData = new FormData();
        formData.append('nom', nom);  
        formData.append('image', image);  

        
        Inertia.post(route('categorie.store'), formData, {
            onFinish: () => reset(),  
        });
    };

    
    const reset = () => {
        setNom('');  
        setImage(null);  
    };

    
    const deleteCategory = (categoryId) => {
        if (window.confirm('Are you sure you want to delete this category?')) {
            
            Inertia.delete(route('categorie.destroy', categoryId));
        }
    };
    const editCategory = (categoryId) => {

            Inertia.get(route('categorie.edit', categoryId));
    };

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />
            <div>



                <Header user={user} />


                
                <div className="w-full pt-10 flex justify-around max-sm:flex-col ">

                {user.role == "admin" &&(
                    <>
                        <form onSubmit={submit} className="space-y-1 max-w-md bg-white p-6 rounded-lg shadow-md h-max">
                        <h2 className="text-2xl font-bold text-center text-gray-800">Ajouter Categorie</h2>

                        <div className="flex flex-col space-y-2">
                            <label htmlFor="image" className="text-lg font-semibold text-gray-700">
                                Upload image
                            </label>
                            <input
                                type="file"
                                id="image"
                                className="w-full p-3 border border-gray-300 rounded-lg hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                onChange={(e) => setImage(e.target.files[0])}
                            />
                        </div>

                        <div className="flex flex-col space-y-2">
                            <label htmlFor="name" className="text-lg font-semibold text-gray-700">
                                Nom
                            </label>
                            <input
                                type="text"
                                id="name"
                                value={nom}
                                onChange={(e) => setNom(e.target.value)}
                                placeholder="Enter category name"
                                className="w-full p-3 border border-gray-300 rounded-lg hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                            />
                        </div>

                        <div className="flex justify-center">
                            <button
                                type="submit"
                                className="px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                            >
                                Submit
                            </button>
                        </div>
                    </form>
                    </>
                )}
                    <table className={`table-auto border-collapse ${user.role == "admin"?'w-1/2':'w-4/5'} bg-white shadow-md rounded-lg overflow-hidden h-max`}>
                        <thead className="bg-gray-100">
                            <tr className="bg-blue-500">
                                <th className="px-6 py-3 text-left text-sm font-semibold text-white">Image</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-white">Nom</th>
                                {user.role == "admin" && (
                                    <>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Action</th>
                                    </>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {categories.map((category) => (
                                <tr className="border-t hover:bg-gray-50" key={category.id}>
                                    <td className="px-6 py-4 text-sm text-gray-800">
                                        <img
                                            src={`storage/${category.image}`}
                                            alt={category.nom}
                                            className="w-28 h-20"
                                        />
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-800">{category.nom}</td>
                                   {user.role == "admin" && (
                                    <>
                                     <td className="px-6 py-4 text-sm text-gray-800">
                                        <button
                                            onClick={() => editCategory(category.id)}
                                            className="text-blue-500 hover:text-blue-700 mr-4"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => deleteCategory(category.id)}
                                            className="text-red-500 hover:text-red-700"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                    </>
                                   )}
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
