import { useState } from 'react';
import { usePage, Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Header from '@/Components/Header';
import Navbar from '../Navbar';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCreditCard, FaLock, FaCheckCircle, FaTimesCircle, FaPrint, FaExchangeAlt, FaShoppingCart, FaBoxOpen, FaStar, FaComment } from 'react-icons/fa';
import { GiPayMoney, GiReceiveMoney } from 'react-icons/gi';

export default function Index() {
    const { paniers, user, auth } = usePage().props;
    const [searchTerm, setSearchTerm] = useState('');
    const [showPaymentForm, setShowPaymentForm] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentResult, setPaymentResult] = useState(null);
    const [showPaidItems, setShowPaidItems] = useState(false);
    const [showReviewForm, setShowReviewForm] = useState({});
    const [reviewData, setReviewData] = useState({});
    const [reviewResult, setReviewResult] = useState(null);
    const [localPaniers, setLocalPaniers] = useState(paniers);

    const [paymentData, setPaymentData] = useState({
        card_number: '',
        card_holder: '',
        expiry_month: '',
        expiry_year: '',
        cvv: '',
        billing_address: '',
        city: '',
        postal_code: '',
        country: '',
        payment_method: 'credit_card'
    });

    const paidItems = localPaniers.filter(panier => panier.status === 'paid');
    const unpaidItems = localPaniers.filter(panier => panier.status === 'not_paid');
    
    const filteredPaidItems = paidItems.filter(panier =>
        (panier.user?.name ?? 'N/A').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (panier.produit?.nom ?? 'N/A').toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    const filteredUnpaidItems = unpaidItems.filter(panier =>
        (panier.user?.name ?? 'N/A').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (panier.produit?.nom ?? 'N/A').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const total = unpaidItems.reduce((sum, panier) => {
        const itemPrice = panier.produit?.prix || 0;
        const quantity = panier.quantity || 1;
        return sum + (itemPrice * quantity);
    }, 0);

    const handlePaymentSubmit = async (e) => {
        e.preventDefault();
        setIsProcessing(true);
        setPaymentResult(null);

        try {
            const response = await axios.post('/payment/process', paymentData);
            
            if (response.data.success) {
                setPaymentResult({
                    success: true,
                    message: response.data.message,
                    total: response.data.total,
                    orderCount: response.data.order_count
                });
                
                setPaymentData({
                    card_number: '',
                    card_holder: '',
                    expiry_month: '',
                    expiry_year: '',
                    cvv: '',
                    billing_address: '',
                    city: '',
                    postal_code: '',
                    country: '',
                    payment_method: 'credit_card'
                });
                
                setTimeout(() => {
                    window.location.reload();
                }, 3000);
            }
        } catch (error) {
            setPaymentResult({
                success: false,
                message: error.response?.data?.message || 'Une erreur est survenue lors du paiement.'
            });
        } finally {
            setIsProcessing(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setPaymentData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleQuantityChange = async (panierId, newQuantity) => {
        if (newQuantity < 1) return;
        
        try {
            const response = await axios.patch(`/paniers/${panierId}`, {
                quantity: newQuantity
            });
            
            if (response.data.success) {
                setLocalPaniers(prevPaniers => 
                    prevPaniers.map(panier => 
                        panier.id === panierId 
                            ? { ...panier, quantity: response.data.quantity }
                            : panier
                    )
                );
            }
        } catch (error) {
            console.error('Error updating quantity:', error);
            alert(error.response?.data?.message || 'Erreur lors de la mise à jour de la quantité');
        }
    };

    const formatCardNumber = (value) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        const matches = v.match(/\d{4,16}/g);
        const match = matches && matches[0] || '';
        const parts = [];
        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }
        if (parts.length) {
            return parts.join(' ');
        } else {
            return v;
        }
    };

    const printReceipt = (panier) => {
        const receiptContent = `
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; text-align: center; }
                    .receipt-container { border: 2px solid #333; padding: 20px; width: 350px; margin: auto; }
                    .receipt-title { font-size: 20px; font-weight: bold; margin-bottom: 15px; }
                    .receipt-info { text-align: left; font-size: 14px; line-height: 1.6; }
                    .receipt-info p { margin: 5px 0; }
                    .footer { margin-top: 15px; font-size: 12px; color: #777; }
                    .product-img { width: 100px; height: 100px; object-fit: cover; margin: 10px auto; }
                    .total-section { border-top: 1px solid #ccc; margin-top: 10px; padding-top: 10px; }
                    .payment-info { background: #f5f5f5; padding: 10px; margin-top: 10px; border-radius: 5px; }
                </style>
            </head>
            <body>
                <div class="receipt-container">
                    <div class="receipt-title">Reçu de Paiement</div>
                    ${panier.produit?.image ? `<img src={storage/${item.produit.image}} class="product-img" alt="${panier.produit.nom}">` : ''}
                    <div class="receipt-info">
                        <p><strong>ID Commande:</strong> ${panier.id}</p>
                        <p><strong>Utilisateur:</strong> ${panier.user?.name ?? 'N/A'}</p>
                        <p><strong>Produit:</strong> ${panier.produit?.nom ?? 'N/A'}</p>
                        <p><strong>Quantité:</strong> ${panier.quantity || 1}</p>
                        <p><strong>Prix unitaire:</strong> ${panier.produit?.prix ?? 'N/A'}€</p>
                        <p><strong>Prix total:</strong> ${(panier.produit?.prix || 0) * (panier.quantity || 1)}€</p>
                        <p><strong>Status:</strong> ${panier.status}</p>
                        ${panier.payment_date ? `<p><strong>Date de paiement:</strong> ${new Date(panier.payment_date).toLocaleDateString()}</p>` : ''}
                        ${panier.payment_method ? `<p><strong>Méthode de paiement:</strong> ${panier.payment_method}</p>` : ''}
                    </div>
                    
                    ${panier.billing_address ? `
                    <div class="payment-info">
                        <h4>Adresse de facturation:</h4>
                        <p>${panier.billing_address}</p>
                        <p>${panier.city || ''} ${panier.postal_code || ''}</p>
                        <p>${panier.country || ''}</p>
                    </div>
                    ` : ''}
                    
                    <div class="footer">Merci pour votre achat!</div>
                </div>
            </body>
            </html>
        `;

        const newWindow = window.open();
        newWindow.document.write(receiptContent);
        newWindow.document.close();
        newWindow.print();
    };

    const handleReviewSubmit = async (e, produitId) => {
        e.preventDefault();
        
        if (!reviewData[produitId]) {
            alert('Veuillez remplir tous les champs');
            return;
        }

        console.log('Submitting review for product:', produitId);
        console.log('Review data:', reviewData[produitId]);

        try {
            const response = await axios.post('/reviews', {
                produit_id: produitId,
                rating: reviewData[produitId].rating,
                comment: reviewData[produitId].comment
            });

            console.log('Review submission response:', response.data);

            if (response.data.success) {
                setReviewResult({
                    success: true,
                    message: response.data.message
                });
                
                setReviewData(prev => ({
                    ...prev,
                    [produitId]: { rating: 5, comment: '' }
                }));
                
                setShowReviewForm(prev => ({
                    ...prev,
                    [produitId]: false
                }));

                setTimeout(() => setReviewResult(null), 3000);
            }
        } catch (error) {
            console.error('Review submission error:', error);
            setReviewResult({
                success: false,
                message: error.response?.data?.message || 'Une erreur est survenue lors de l\'ajout de l\'avis.'
            });
        }
    };

    const handleReviewInputChange = (produitId, field, value) => {
        setReviewData(prev => ({
            ...prev,
            [produitId]: {
                ...prev[produitId],
                [field]: value
            }
        }));
    };

    const toggleReviewForm = (produitId) => {
        setShowReviewForm(prev => ({
            ...prev,
            [produitId]: !prev[produitId]
        }));
        
        if (!reviewData[produitId]) {
            setReviewData(prev => ({
                ...prev,
                [produitId]: { rating: 5, comment: '' }
            }));
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Panier" />
            {user.role !== "user" ? <Header user={user} /> : <Navbar auth={auth} />}
            
            <div className="w-full pt-10 px-4 max-w-7xl mx-auto">
                <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                    <div className="flex items-center justify-between mb-6">
                        <h1 className="text-3xl font-extrabold text-gray-800 flex items-center">
                            {user.role === 'user' ? (
                                <>
                                    <FaShoppingCart className="mr-3 text-indigo-600" />
                                    Mon Panier
                                </>
                            ) : (
                                <>
                                    <FaBoxOpen className="mr-3 text-indigo-600" />
                                    Paniers des Utilisateurs
                                </>
                            )}
                        </h1>
                        
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setShowPaidItems(!showPaidItems)}
                            className="flex items-center bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-lg font-medium shadow-md"
                        >
                            <FaExchangeAlt className="mr-2" />
                            {showPaidItems ? 'Voir non payés' : 'Voir payés'}
                        </motion.button>
                    </div>

                    {user.role === 'user' && unpaidItems.length > 0 && (
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-6 border border-blue-200 relative overflow-hidden">
                            <div className="absolute -right-10 -top-10 w-32 h-32 bg-blue-200 rounded-full opacity-20"></div>
                            <div className="absolute -right-5 -top-5 w-16 h-16 bg-blue-300 rounded-full opacity-30"></div>
                            <div className="relative z-10">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                    Résumé de votre commande
                                </h3>
                                
                                <div className="space-y-3 mb-4">
                                    {unpaidItems.map((item, index) => (
                                        <div key={item.id} className="flex justify-between items-center bg-white/50 rounded-lg p-3">
                                            <div className="flex items-center space-x-3">
                                                {item.produit?.image && (
                                                    <img 
                                                        src={`storage/${item.produit.image}`}
                                                        alt={item.produit.nom}
                                                        className="w-10 h-10 object-cover rounded-md"
                                                    />
                                                )}
                                                <div>
                                                    <p className="font-medium text-gray-800">{item.produit?.nom}</p>
                                                    <p className="text-sm text-gray-600">Quantité: {item.quantity || 1}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold text-gray-800">
                                                    {(item.produit?.prix || 0) * (item.quantity || 1)}€
                                                </p>
                                                <p className="text-sm text-gray-600">
                                                    {item.produit?.prix}€ × {item.quantity || 1}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                
                                <div className="flex justify-between items-center border-t border-blue-200 pt-4">
                                    <div>
                                        <p className="text-gray-600">
                                            {unpaidItems.length} article{unpaidItems.length > 1 ? 's' : ''} • Total: <span className="font-bold text-blue-600">{total}€</span>
                                        </p>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Livraison gratuite • Paiement sécurisé
                                        </p>
                                    </div>
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setShowPaymentForm(!showPaymentForm)}
                                        className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all flex items-center"
                                    >
                                        {showPaymentForm ? (
                                            <>
                                                <FaTimesCircle className="mr-2" />
                                                Annuler
                                            </>
                                        ) : (
                                            <>
                                                <GiPayMoney className="mr-2 text-lg" />
                                                Procéder au paiement
                                            </>
                                        )}
                                    </motion.button>
                                </div>
                            </div>
                        </div>
                    )}

                    <AnimatePresence>
                        {showPaymentForm && user.role === 'user' && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="bg-white border-2 border-gray-200 rounded-lg p-6 mb-6"
                            >
                                <div className="flex items-center mb-6">
                                    <FaCreditCard className="text-2xl text-blue-600 mr-3" />
                                    <h3 className="text-xl font-bold text-gray-800">Informations de paiement</h3>
                                </div>

                                {paymentResult && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className={`mb-6 p-4 rounded-lg flex items-center ${
                                            paymentResult.success 
                                                ? 'bg-green-100 border border-green-300 text-green-800' 
                                                : 'bg-red-100 border border-red-300 text-red-800'
                                        }`}
                                    >
                                        {paymentResult.success ? (
                                            <FaCheckCircle className="text-xl mr-3" />
                                        ) : (
                                            <FaTimesCircle className="text-xl mr-3" />
                                        )}
                                        <div>
                                            <p className="font-semibold">{paymentResult.message}</p>
                                            {paymentResult.success && (
                                                <p className="text-sm mt-1">
                                                    Total payé: {paymentResult.total}€ • {paymentResult.orderCount} article(s)
                                                </p>
                                            )}
                                        </div>
                                    </motion.div>
                                )}

                                <form onSubmit={handlePaymentSubmit} className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Méthode de paiement
                                        </label>
                                        <select
                                            name="payment_method"
                                            value={paymentData.payment_method}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            required
                                        >
                                            <option value="credit_card">Carte de crédit</option>
                                            <option value="debit_card">Carte de débit</option>
                                            <option value="paypal">PayPal</option>
                                            <option value="bank_transfer">Virement bancaire</option>
                                        </select>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Numéro de carte
                                            </label>
                                            <input
                                                type="text"
                                                name="card_number"
                                                value={paymentData.card_number}
                                                onChange={(e) => {
                                                    const formatted = formatCardNumber(e.target.value);
                                                    setPaymentData(prev => ({ ...prev, card_number: formatted }));
                                                }}
                                                placeholder="1234 5678 9012 3456"
                                                maxLength="19"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Titulaire de la carte
                                            </label>
                                            <input
                                                type="text"
                                                name="card_holder"
                                                value={paymentData.card_holder}
                                                onChange={handleInputChange}
                                                placeholder="John Doe"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Mois d'expiration
                                            </label>
                                            <select
                                                name="expiry_month"
                                                value={paymentData.expiry_month}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                required
                                            >
                                                <option value="">Sélectionner</option>
                                                {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                                                    <option key={month} value={month.toString().padStart(2, '0')}>
                                                        {month.toString().padStart(2, '0')}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Année d'expiration
                                            </label>
                                            <select
                                                name="expiry_year"
                                                value={paymentData.expiry_year}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                required
                                            >
                                                <option value="">Sélectionner</option>
                                                {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() + i).map(year => (
                                                    <option key={year} value={year}>
                                                        {year}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Code de sécurité (CVV)
                                            </label>
                                            <input
                                                type="text"
                                                name="cvv"
                                                value={paymentData.cvv}
                                                onChange={handleInputChange}
                                                placeholder="123"
                                                maxLength="4"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Adresse de facturation
                                        </label>
                                        <input
                                            type="text"
                                            name="billing_address"
                                            value={paymentData.billing_address}
                                            onChange={handleInputChange}
                                            placeholder="123 Rue de la Paix"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            required
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Ville
                                            </label>
                                            <input
                                                type="text"
                                                name="city"
                                                value={paymentData.city}
                                                onChange={handleInputChange}
                                                placeholder="Paris"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Code postal
                                            </label>
                                            <input
                                                type="text"
                                                name="postal_code"
                                                value={paymentData.postal_code}
                                                onChange={handleInputChange}
                                                placeholder="75001"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Pays
                                            </label>
                                            <input
                                                type="text"
                                                name="country"
                                                value={paymentData.country}
                                                onChange={handleInputChange}
                                                placeholder="France"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                        <div className="flex items-start">
                                            <FaLock className="text-blue-600 mt-1 mr-3 flex-shrink-0" />
                                            <div>
                                                <h4 className="font-semibold text-blue-800 mb-1">Paiement sécurisé</h4>
                                                <p className="text-sm text-blue-700">
                                                    Vos informations de paiement sont protégées par un cryptage SSL de niveau bancaire. 
                                                    Nous ne stockons jamais vos données de carte de crédit.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end">
                                        <motion.button
                                            type="submit"
                                            disabled={isProcessing}
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            className={`px-8 py-3 rounded-lg font-semibold text-white shadow-lg transition-all flex items-center ${
                                                isProcessing
                                                    ? 'bg-gray-400 cursor-not-allowed'
                                                    : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'
                                            }`}
                                        >
                                            {isProcessing ? (
                                                <>
                                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                                    Traitement en cours...
                                                </>
                                            ) : (
                                                <>
                                                    <GiPayMoney className="mr-2 text-lg" />
                                                    Payer {total}€
                                                </>
                                            )}
                                        </motion.button>
                                    </div>
                                </form>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="relative mb-6">
                        <input
                            type="text"
                            placeholder="🔍 Rechercher par utilisateur ou produit..."
                            className="border border-gray-300 pl-10 pr-4 py-2 w-full rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <span className="absolute left-3 top-2.5 text-gray-400">🔎</span>
                    </div>

                    {((showPaidItems && filteredPaidItems.length === 0) || (!showPaidItems && filteredUnpaidItems.length === 0)) && (
                        <div className="text-center py-12">
                            <GiReceiveMoney className="mx-auto text-5xl text-gray-300 mb-4" />
                            <h3 className="text-xl font-medium text-gray-600 mb-2">
                                {showPaidItems ? 'Aucun article payé trouvé' : 'Aucun article non payé trouvé'}
                            </h3>
                            <p className="text-gray-500">
                                {showPaidItems 
                                    ? 'Vous n\'avez pas encore d\'articles payés dans votre historique.'
                                    : 'Votre panier est actuellement vide.'}
                            </p>
                        </div>
                    )}

                    {!showPaidItems && filteredUnpaidItems.length > 0 && (
                        <div className="overflow-hidden rounded-lg shadow-md mb-8">
                            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4 flex items-center">
                                <GiPayMoney className="text-xl mr-3" />
                                <h2 className="text-xl font-bold">Articles non payés ({filteredUnpaidItems.length})</h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-sm">
                                    <thead className="bg-gray-100">
                                        <tr>
                                            <th className="py-3 px-4 text-left">Produit</th>
                                            {user.role === "admin" && <th className="py-3 px-4 text-left">Utilisateur</th>}
                                            <th className="py-3 px-4 text-left">Quantité</th>
                                            <th className="py-3 px-4 text-left">Prix unitaire</th>
                                            <th className="py-3 px-4 text-left">Prix total</th>
                                            <th className="py-3 px-4 text-left">Image</th>
                                            <th className="py-3 px-4 text-left">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredUnpaidItems.map((panier, index) => (
                                            <tr key={panier.id} className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-blue-50 transition`}>
                                                <td className="py-4 px-4 font-medium text-gray-800">
                                                    {panier.produit?.nom ?? 'N/A'}
                                                </td>
                                                {user.role === "admin" && (
                                                    <td className="py-4 px-4 text-gray-600">
                                                        {panier.user?.name ?? 'N/A'}
                                                    </td>
                                                )}
                                                <td className="py-4 px-4 text-gray-600">
                                                    <div className="flex items-center space-x-2">
                                                        {user.role === 'user' && (
                                                            <button
                                                            onClick={() => handleQuantityChange(panier.id, (panier.quantity || 1) - 1)}
                                                            className="w-6 h-6 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center text-sm font-bold"
                                                        >
                                                            -
                                                        </button>
                                                        )}
                                                        <span className="min-w-[2rem] text-center">{panier.quantity || 1}</span>
                                                              {user.role === 'user' && (
                                                            <button
                                                            onClick={() => handleQuantityChange(panier.id, (panier.quantity || 1) + 1)}
                                                            className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${
                                                                panier.produit?.stock <= (panier.quantity || 1)
                                                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                                    : 'bg-gray-200 hover:bg-gray-300'
                                                            }`}
                                                            disabled={panier.produit?.stock <= (panier.quantity || 1)}
                                                        >
                                                            +
                                                        </button>
                                                              )}
                                                        
                                                    </div>
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        Stock: {panier.produit?.stock || 0}
                                                    </div>
                                                </td>
                                                <td className="py-4 px-4 text-gray-600">
                                                    {panier.produit?.prix ?? 'N/A'} dh
                                                </td>
                                                <td className="py-4 px-4 text-gray-600">
                                                    {(panier.produit?.prix || 0) * (panier.quantity || 1)} dh
                                                </td>
                                                <td className="py-4 px-4">
                                                    {panier.produit?.image ? (
                                                        <img 
                                                             src={`storage/${panier.produit.image}`}
                                                            alt={panier.produit.nom} 
                                                            className="w-12 h-12 object-cover rounded-md"
                                                        />
                                                    ) : (
                                                        <div className="w-12 h-12 bg-gray-200 rounded-md flex items-center justify-center text-gray-400">
                                                            N/A
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-4 px-4">
                                                    <div className="flex space-x-2">
                                                        <motion.button
                                                            whileHover={{ scale: 1.05 }}
                                                            whileTap={{ scale: 0.95 }}
                                                            className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-3 py-1 rounded-full shadow hover:shadow-md transition flex items-center text-sm"
                                                            onClick={() => printReceipt(panier)}
                                                        >
                                                            <FaPrint className="mr-1" />
                                                            Imprimer
                                                        </motion.button>
                                                        {user.role === 'admin' && (
                                                            <motion.button
                                                                whileHover={{ scale: 1.05 }}
                                                                whileTap={{ scale: 0.95 }}
                                                                className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-1 rounded-full shadow hover:shadow-md transition flex items-center text-sm"
                                                            >
                                                                Marquer payé
                                                            </motion.button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {showPaidItems && filteredPaidItems.length > 0 && (
                        <div className="overflow-hidden rounded-lg shadow-md">
                            <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-4 flex items-center">
                                <GiReceiveMoney className="text-xl mr-3" />
                                <h2 className="text-xl font-bold">Historique des achats ({filteredPaidItems.length})</h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-sm">
                                    <thead className="bg-gray-100">
                                        <tr>
                                            <th className="py-3 px-4 text-left">Produit</th>
                                            {user.role === "admin" && <th className="py-3 px-4 text-left">Utilisateur</th>}
                                            <th className="py-3 px-4 text-left">Quantité</th>
                                            <th className="py-3 px-4 text-left">Prix unitaire</th>
                                            <th className="py-3 px-4 text-left">Prix total</th>
                                            <th className="py-3 px-4 text-left">Image</th>
                                            <th className="py-3 px-4 text-left">Date</th>
                                            <th className="py-3 px-4 text-left">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredPaidItems.map((panier, index) => (
                                            <tr key={panier.id} className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-green-50 transition`}>
                                                <td className="py-4 px-4 font-medium text-gray-800">
                                                    {panier.produit?.nom ?? 'N/A'}
                                                </td>
                                                {user.role === "admin" && (
                                                    <td className="py-4 px-4 text-gray-600">
                                                        {panier.user?.name ?? 'N/A'}
                                                    </td>
                                                )}
                                                <td className="py-4 px-4 text-gray-600">
                                                    {panier.quantity || 1}
                                                </td>
                                                <td className="py-4 px-4 text-gray-600">
                                                    {panier.produit?.prix ?? 'N/A'} dh
                                                </td>
                                                <td className="py-4 px-4 text-gray-600">
                                                    {(panier.produit?.prix || 0) * (panier.quantity || 1)} dh
                                                </td>
                                                <td className="py-4 px-4">
                                                    {panier.produit?.image ? (
                                                        <img 
                                                            src={`storage/${panier.produit.image}`}
                                                            alt={panier.produit.nom} 
                                                            className="w-12 h-12 object-cover rounded-md"
                                                        />
                                                    ) : (
                                                        <div className="w-12 h-12 bg-gray-200 rounded-md flex items-center justify-center text-gray-400">
                                                            N/A
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-4 px-4 text-gray-500 text-sm">
                                                    {panier.updated_at ? new Date(panier.updated_at).toLocaleDateString() : 'N/A'}
                                                </td>
                                                <td className="py-4 px-4">
                                                    <div className="flex space-x-2">
                                                        <motion.button
                                                            whileHover={{ scale: 1.05 }}
                                                            whileTap={{ scale: 0.95 }}
                                                            className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-3 py-1 rounded-full shadow hover:shadow-md transition flex items-center text-sm"
                                                            onClick={() => printReceipt(panier)}
                                                        >
                                                            <FaPrint className="mr-1" />
                                                            Imprimer
                                                        </motion.button>
                                                        {user.role === 'user' && (
                                                            <motion.button
                                                                whileHover={{ scale: 1.05 }}
                                                                whileTap={{ scale: 0.95 }}
                                                                className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-3 py-1 rounded-full shadow hover:shadow-md transition flex items-center text-sm"
                                                                onClick={() => toggleReviewForm(panier.produit_id)}
                                                            >
                                                                <FaComment className="mr-1" />
                                                                Avis
                                                            </motion.button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    <AnimatePresence>
                        {Object.keys(showReviewForm).some(key => showReviewForm[key]) && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
                                onClick={() => {
                                    setShowReviewForm({});
                                }}
                            >
                                {filteredPaidItems.map((panier) => (
                                    showReviewForm[panier.produit_id] && (
                                        <motion.div
                                            key={`review-modal-${panier.produit_id}`}
                                            initial={{ scale: 0.8, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            exit={{ scale: 0.8, opacity: 0 }}
                                            className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <div className="flex items-center justify-between mb-6">
                                                <div className="flex items-center">
                                                    <FaStar className="text-3xl text-yellow-500 mr-4" />
                                                    <h3 className="text-2xl font-bold text-gray-800">
                                                        Laisser un avis pour {panier.produit?.nom}
                                                    </h3>
                                                </div>
                                                <button
                                                    onClick={() => toggleReviewForm(panier.produit_id)}
                                                    className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                                                >
                                                    ×
                                                </button>
                                            </div>

                                            {reviewResult && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className={`mb-6 p-4 rounded-xl flex items-center ${
                                                        reviewResult.success 
                                                            ? 'bg-green-100 border border-green-300 text-green-800' 
                                                            : 'bg-red-100 border border-red-300 text-red-800'
                                                    }`}
                                                >
                                                    {reviewResult.success ? (
                                                        <FaCheckCircle className="text-xl mr-3" />
                                                    ) : (
                                                        <FaTimesCircle className="text-xl mr-3" />
                                                    )}
                                                    <span className="font-medium">{reviewResult.message}</span>
                                                </motion.div>
                                            )}

                                            <form onSubmit={(e) => handleReviewSubmit(e, panier.produit_id)} className="space-y-6">
                                                <div>
                                                    <label className="block text-lg font-semibold text-gray-700 mb-4">
                                                        Note (1-5 étoiles)
                                                    </label>
                                                    <div className="flex space-x-2">
                                                        {[1, 2, 3, 4, 5].map((star) => (
                                                            <motion.button
                                                                key={star}
                                                                type="button"
                                                                whileHover={{ scale: 1.2 }}
                                                                whileTap={{ scale: 0.9 }}
                                                                onClick={() => handleReviewInputChange(panier.produit_id, 'rating', star)}
                                                                className={`text-4xl transition-colors ${
                                                                    (reviewData[panier.produit_id]?.rating || 5) >= star
                                                                        ? 'text-yellow-400'
                                                                        : 'text-gray-300'
                                                                } hover:text-yellow-400`}
                                                            >
                                                                ★
                                                            </motion.button>
                                                        ))}
                                                    </div>
                                                    <p className="text-sm text-gray-600 mt-2">
                                                        Note sélectionnée: {reviewData[panier.produit_id]?.rating || 5}/5
                                                    </p>
                                                </div>

                                                <div>
                                                    <label className="block text-lg font-semibold text-gray-700 mb-3">
                                                        Commentaire
                                                    </label>
                                                    <textarea
                                                        value={reviewData[panier.produit_id]?.comment || ''}
                                                        onChange={(e) => handleReviewInputChange(panier.produit_id, 'comment', e.target.value)}
                                                        placeholder="Partagez votre expérience avec ce produit..."
                                                        className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 resize-none text-lg"
                                                        rows="5"
                                                        required
                                                    />
                                                    <p className="text-sm text-gray-600 mt-2">
                                                        Minimum 10 caractères
                                                    </p>
                                                </div>

                                                <div className="flex justify-end space-x-4 pt-4">
                                                    <motion.button
                                                        type="button"
                                                        whileHover={{ scale: 1.05 }}
                                                        whileTap={{ scale: 0.95 }}
                                                        onClick={() => toggleReviewForm(panier.produit_id)}
                                                        className="px-6 py-3 bg-gray-500 text-white rounded-xl font-semibold hover:bg-gray-600 transition-colors"
                                                    >
                                                        Annuler
                                                    </motion.button>
                                                    <motion.button
                                                        type="submit"
                                                        whileHover={{ scale: 1.05 }}
                                                        whileTap={{ scale: 0.95 }}
                                                        className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white rounded-xl font-semibold transition-all flex items-center"
                                                    >
                                                        <FaStar className="mr-2" />
                                                        Publier l'avis
                                                    </motion.button>
                                                </div>
                                            </form>
                                        </motion.div>
                                    )
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}