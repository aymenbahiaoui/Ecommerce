import { useForm, usePage } from "@inertiajs/react";
import { FaPhone, FaEnvelope, FaMapMarkerAlt, FaUser, FaComment, FaPaperPlane, FaCheckCircle, FaExclamationTriangle } from "react-icons/fa";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Contact() {
    const { cartCount, wishlistCount, auth } = usePage().props;

    const { data, setData, post, processing, errors, recentlySuccessful, reset } = useForm({
        name: "",
        email: "",
        phone: "",
        message: ""
    });

    const submit = (e) => {
        e.preventDefault();
        post(route("contact.store"), {
            onSuccess: () => {
                reset();
            }
        });
    };

    return (
        <section className="min-h-[50vh] py-10">
            <div>
            <Navbar auth={auth} cartCount={cartCount} wishlistCount={wishlistCount} />
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 grid-cols-1 gap-6">
                    {/* صورة و معلومات */}
                    <div className="lg:mb-0 mb-10">
                        <div className="group w-full h-full relative">
                            <img 
                                src="image/ombre.jpg" 
                                alt="Contact Us" 
                                className="w-full h-full lg:rounded-l-2xl rounded-2xl object-cover brightness-75"
                            />
                            <h1 className="text-white text-4xl font-bold absolute top-11 left-11 drop-shadow-lg">
                                Contact us
                            </h1>
                            <div className="absolute bottom-0 w-full lg:p-11 p-5">
                                <div className="bg-white rounded-lg p-6 shadow-lg">
                                    <a href="tel:+212679024512" className="flex items-center mb-6 hover:text-indigo-600 transition">
                                        <FaPhone className="text-indigo-600" />
                                        <h5 className="ml-5">+212 679 024 512</h5>
                                    </a>
                                    <a href="mailto:hello@aymanbahiaoui.com" className="flex items-center mb-6 hover:text-indigo-600 transition">
                                        <FaEnvelope className="text-indigo-600" />
                                        <h5 className="ml-5">hello@aymanbahiaoui.com</h5>
                                    </a>
                                    <div className="flex items-center hover:text-indigo-600 transition">
                                        <FaMapMarkerAlt className="text-indigo-600" />
                                        <h5 className="ml-5">Bourazil Casablanca</h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <form 
                        className="bg-white/80 backdrop-blur-md p-5 lg:p-11 lg:rounded-r-2xl rounded-2xl shadow-lg border border-gray-100 animate-fadeIn"
                        onSubmit={submit}
                    >
                        <h2 className="text-indigo-600 text-4xl font-semibold mb-11">Send Us A Message</h2>
                        
                        {recentlySuccessful && (
                            <div className="mb-4 p-4 bg-green-100 border border-green-300 text-green-700 rounded-lg flex items-center">
                                <FaCheckCircle className="mr-2 text-green-600" />
                                Message sent successfully! We will get back to you soon.
                            </div>
                        )}

                        {errors.error && (
                            <div className="mb-4 p-4 bg-red-100 border border-red-300 text-red-700 rounded-lg flex items-center">
                                <FaExclamationTriangle className="mr-2 text-red-600" />
                                {errors.error}
                            </div>
                        )}
                        
                        <div className="relative mb-6">
                            <FaUser className="absolute top-4 left-4 text-gray-400" />
                            <input 
                                type="text" 
                                value={data.name} 
                                onChange={(e) => setData("name", e.target.value)}
                                className="w-full h-12 pl-10 text-gray-600 placeholder-gray-400 shadow-sm bg-transparent text-lg rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                                placeholder="Name"
                            />
                            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                        </div>
                        
                        <div className="relative mb-6">
                            <FaEnvelope className="absolute top-4 left-4 text-gray-400" />
                            <input 
                                type="email" 
                                value={data.email} 
                                onChange={(e) => setData("email", e.target.value)}
                                className="w-full h-12 pl-10 text-gray-600 placeholder-gray-400 shadow-sm bg-transparent text-lg rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                                placeholder="Email"
                            />
                            {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                        </div>
                        
                        <div className="relative mb-6">
                            <FaPhone className="absolute top-4 left-4 text-gray-400" />
                            <input 
                                type="tel" 
                                value={data.phone} 
                                onChange={(e) => setData("phone", e.target.value)}
                                className="w-full h-12 pl-10 text-gray-600 placeholder-gray-400 shadow-sm bg-transparent text-lg rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                                placeholder="Phone"
                            />
                            {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
                        </div>
                        
                        <div className="relative mb-6">
                            <FaComment className="absolute top-4 left-4 text-gray-400" />
                            <textarea 
                                value={data.message} 
                                onChange={(e) => setData("message", e.target.value)}
                                className="w-full h-24 pl-10 text-gray-600 placeholder-gray-400 bg-transparent text-lg shadow-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y" 
                                placeholder="Message"
                            ></textarea>
                            {errors.message && <p className="mt-1 text-sm text-red-600">{errors.message}</p>}
                        </div>
                        
                        <button 
                            type="submit"
                            disabled={processing}
                            className={`w-full h-12 flex items-center justify-center gap-2 text-white text-base font-semibold rounded-full transition-all duration-500 shadow-lg ${
                                processing ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-800'
                            }`}
                        >
                            {processing ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                                    </svg>
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <FaPaperPlane /> Send
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
            </div>
        </section>
    );
}
