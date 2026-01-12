import Header from '@/Components/Header';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { Inertia } from '@inertiajs/inertia';
import { useState } from 'react';

export default function Show({ user, oneuser }) {
    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this user?')) {
            Inertia.delete(`/users/${oneuser.id}`);
        }
    };
    const edite=(e)=>{
        
        Inertia.get(route('utilisateur.edit',e))
    }

    return (
        <AuthenticatedLayout>
            <Head title="User Details" />
            <div>
                <Header user={user} />
                <div className="w-full pt-10 flex justify-center">
                    <div className="max-w-sm rounded overflow-hidden shadow-lg bg-white">
                        <img className="w-full" src={`/images/${oneuser.image}`} alt={oneuser.name} />
                        <div className="px-6 py-4">
                            <div className="font-bold text-xl mb-2">{oneuser.name} {oneuser.prenom}</div>
                            <p className="text-gray-700 text-base">
                                <strong>Role:</strong> {oneuser.role}
                            </p>
                            <p className="text-gray-700 text-base">
                                <strong>Gender:</strong> {oneuser.genre ? 'Male' : 'Female'}
                            </p>
                            <p className="text-gray-700 text-base">
                                <strong>City:</strong> {oneuser.ville}
                            </p>
                            <p className="text-gray-700 text-base">
                                <strong>Email:</strong> {oneuser.email}
                            </p>
                        </div>
                        {user.role =="admin" && (
                            <div className="px-6 pt-4 pb-2">
                            <button
                                onClick={() => edite(oneuser.id)}
                                className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mr-2"
                            >
                                Edit
                            </button>
                            <button
                                onClick={handleDelete}
                                className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
                            >
                                Delete
                            </button>
                        </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}