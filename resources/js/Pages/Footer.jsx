export default function Footer() {
    return (
        <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
            <div className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                    
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">ShopEase</h3>
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                            Your trusted store for quality products at the best prices.
                        </p>
                    </div>

                    <div>
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white uppercase">Quick Links</h4>
                        <ul className="mt-4 space-y-2 text-sm text-gray-500 dark:text-gray-400">
                            <li><a href="/shop" className="hover:text-gray-900 dark:hover:text-white">Shop</a></li>
                            <li><a href="/about" className="hover:text-gray-900 dark:hover:text-white">About Us</a></li>
                            <li><a href="/contact" className="hover:text-gray-900 dark:hover:text-white">Contact</a></li>
                            <li><a href="/faq" className="hover:text-gray-900 dark:hover:text-white">FAQ</a></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white uppercase">Follow Us</h4>
                        <div className="flex space-x-5 mt-4">
                            <a href="#" className="text-gray-400 hover:text-gray-900 dark:hover:text-white">
                                <i className="fab fa-facebook-f"></i>
                            </a>
                            <a href="#" className="text-gray-400 hover:text-gray-900 dark:hover:text-white">
                                <i className="fab fa-instagram"></i>
                            </a>
                            <a href="#" className="text-gray-400 hover:text-gray-900 dark:hover:text-white">
                                <i className="fab fa-twitter"></i>
                            </a>
                            <a href="#" className="text-gray-400 hover:text-gray-900 dark:hover:text-white">
                                <i className="fab fa-youtube"></i>
                            </a>
                        </div>
                    </div>
                </div>

                <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-6 text-center text-sm text-gray-500 dark:text-gray-400">
                    © {new Date().getFullYear()} ShopEase. All rights reserved.
                </div>
            </div>
        </footer>
    );
}
