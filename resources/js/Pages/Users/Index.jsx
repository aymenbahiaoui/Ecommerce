import Header from '@/Components/Header';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Inertia } from '@inertiajs/inertia';
import { Head } from '@inertiajs/react';

export default function Index({ user, users }) {

    const showuser=(e)=>{
        
        Inertia.get(route('utilisateur.show',e))
    }
    const edite=(e)=>{
        
        Inertia.get(route('utilisateur.edit',e))
    }
    const deletee=(e)=>{
        
        if(window.confirm('sure de suprimer lutilisateur ?')){
            Inertia.delete(route('utilisateur.destroy',e))
        }
    }

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />
            <Header user={user} />
            <div className="w-full pt-10 px-4">
     
                <table className="table-auto border-collapse bg-white shadow-md rounded-lg overflow-hidden h-max mx-auto">
                        <thead className="bg-gray-100">
                            <tr className="bg-blue-500">
                               
                                <th className="px-6 py-3 text-left text-sm font-semibold text-white">Image</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-white">Nom</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-white">Prenom</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-white">Email</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-white">Genre</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-white">Role</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-white">Ville</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-white">Action</th>
                            </tr>
                        </thead>
                        <tbody>

                        {users
    .filter((e) => e.role !== "admin")
    .filter((e) => !(user.role === "responsable" && e.role === "responsable"))
    .map((e) => (
        <tr className="border-t hover:bg-gray-50" key={e.id}>
            <td className="px-6 py-4 text-sm text-gray-800">
                <img
                    src={`storage/users/${e.image}`}
                    alt={e.nom}
                    className="w-10 h-10"
                />
            </td>
            <td className="px-6 py-4 text-sm text-gray-800">{e.name}</td>
            <td className="px-6 py-4 text-sm text-gray-800">{e.prenom}</td>
            <td className="px-6 py-4 text-sm text-gray-800">{e.email}</td>
            <td className="px-6 py-4 text-sm text-gray-800">{e.genre ? "homme" : "femme"}</td>
            <td className="px-6 py-4 text-sm text-gray-800">{e.role}</td>
            <td className="px-6 py-4 text-sm text-gray-800">{e.ville}</td>

            <td className="px-6 py-4 text-sm text-gray-800">
                <button
                    onClick={() => showuser(e.id)}
                    className="text-blue-500 hover:text-blue-700 mr-4"
                >
                    afficher
                </button>
                {user.role === "admin" && (
                    <>
                        <button
                            onClick={() => edite(e.id)}
                            className="text-yellow-500 hover:text-yellow-700 mr-4"
                        >
                            Edit
                        </button>
                        <button
                            onClick={() => deletee(e.id)}
                            className="text-red-500 hover:text-red-700"
                        >
                            Delete
                        </button>
                    </>
                )}
            </td>
        </tr>
    ))}

</tbody>

                    </table>
            </div>
        </AuthenticatedLayout>
    );
}
