import { Head } from '@inertiajs/react';
import { 
    Chart as ChartJS, 
    CategoryScale, 
    LinearScale, 
    PointElement, 
    LineElement, 
    BarElement,
    ArcElement,
    Title, 
    Tooltip, 
    Legend,
    Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { 
    FaUsers, 
    FaBox, 
    FaShoppingCart, 
    FaHeart, 
    FaEuroSign, 
    FaClock,
    FaChartLine,
    FaExclamationTriangle
} from 'react-icons/fa';
import { motion } from 'framer-motion';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

export default function AdminDashboard({ 
    stats, 
    recentOrders, 
    topProducts, 
    monthlySales, 
    categoryStats, 
    userRegistrations 
}) {
    const salesChartData = {
        labels: monthlySales?.map(item => item.month) || [],
        datasets: [
            {
                label: 'Ventes mensuelles (€)',
                data: monthlySales?.map(item => item.sales) || [],
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.4,
            },
        ],
    };

    const userChartData = {
        labels: userRegistrations?.map(item => item.date) || [],
        datasets: [
            {
                label: 'Nouveaux utilisateurs',
                data: userRegistrations?.map(item => item.users) || [],
                backgroundColor: 'rgba(34, 197, 94, 0.8)',
                borderColor: 'rgb(34, 197, 94)',
                borderWidth: 1,
            },
        ],
    };

    const categoryChartData = {
        labels: categoryStats?.map(cat => cat.nom) || [],
        datasets: [
            {
                data: categoryStats?.map(cat => cat.produits_count) || [],
                backgroundColor: [
                    '#3B82F6',
                    '#10B981',
                    '#F59E0B',
                    '#EF4444',
                    '#8B5CF6',
                    '#06B6D4',
                    '#F97316',
                    '#84CC16',
                ],
                borderWidth: 2,
                borderColor: '#fff',
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
        },
        scales: {
            y: {
                beginAtZero: true,
            },
        },
    };

    const doughnutOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'bottom',
            },
        },
    };

    const StatCard = ({ title, value, icon: Icon, color, change }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-md p-6 border-l-4"
            style={{ borderLeftColor: color }}
        >
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-600">{title}</p>
                    <p className="text-2xl font-bold text-gray-900">{value}</p>
                    {change && (
                        <p className="text-sm text-green-600 mt-1">
                            +{change}% ce mois
                        </p>
                    )}
                </div>
                <div className="p-3 rounded-full" style={{ backgroundColor: `${color}20` }}>
                    <Icon className="text-2xl" style={{ color }} />
                </div>
            </div>
        </motion.div>
    );

    return (
        <>
            <Head title="Admin Dashboard" />
            
            <div className="py-8 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">Tableau de bord Admin</h1>
                        <p className="mt-2 text-gray-600">
                            Vue d'ensemble de votre boutique en ligne
                        </p>
                    </div>

                    {/* Statistics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <StatCard
                            title="Utilisateurs totaux"
                            value={stats.totalUsers}
                            icon={FaUsers}
                            color="#3B82F6"
                            change={12}
                        />
                        <StatCard
                            title="Produits"
                            value={stats.totalProducts}
                            icon={FaBox}
                            color="#10B981"
                            change={8}
                        />
                        <StatCard
                            title="Commandes"
                            value={stats.totalOrders}
                            icon={FaShoppingCart}
                            color="#F59E0B"
                            change={15}
                        />
                        <StatCard
                            title="Revenus totaux"
                            value={`${stats.totalRevenue}€`}
                            icon={FaEuroSign}
                            color="#EF4444"
                            change={23}
                        />
                    </div>

                    {/* Charts Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        {/* Sales Chart */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-white rounded-lg shadow-md p-6"
                        >
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                <FaChartLine className="mr-2 text-blue-600" />
                                Évolution des ventes
                            </h3>
                            <Line data={salesChartData} options={chartOptions} />
                        </motion.div>

                        {/* User Registration Chart */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-white rounded-lg shadow-md p-6"
                        >
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                <FaUsers className="mr-2 text-green-600" />
                                Inscriptions utilisateurs
                            </h3>
                            <Bar data={userChartData} options={chartOptions} />
                        </motion.div>
                    </div>

                    {/* Bottom Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Category Distribution */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-lg shadow-md p-6"
                        >
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                Distribution par catégorie
                            </h3>
                            <div className="h-64">
                                <Doughnut data={categoryChartData} options={doughnutOptions} />
                            </div>
                        </motion.div>

                        {/* Recent Orders */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-lg shadow-md p-6"
                        >
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                <FaClock className="mr-2 text-orange-600" />
                                Commandes récentes
                            </h3>
                                                         <div className="space-y-3">
                                 {recentOrders?.map((order, index) => (
                                    <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                {order.produit?.nom || 'Produit supprimé'}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                {order.user?.name || 'Utilisateur supprimé'}
                                            </p>
                                        </div>
                                                                                 <div className="text-right">
                                             <p className="font-semibold text-green-600">
                                                 {order.produit?.prix || 0}€
                                             </p>
                                             <p className="text-xs text-gray-500">
                                                 {new Date(order.created_at).toLocaleDateString()}
                                             </p>
                                         </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Top Products */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-lg shadow-md p-6"
                        >
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                <FaBox className="mr-2 text-purple-600" />
                                Produits populaires
                            </h3>
                                                         <div className="space-y-3">
                                 {topProducts?.map((product, index) => (
                                    <div key={product.produit_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center">
                                            <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mr-3">
                                                {index + 1}
                                            </span>
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    {product.produit?.nom || 'Produit supprimé'}
                                                </p>
                                                <p className="text-sm text-gray-600">
                                                    {product.total_sales} ventes
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-semibold text-blue-600">
                                                {product.produit?.prix || 0}€
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>

                    {/* Additional Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <div className="flex items-center">
                                <FaHeart className="text-red-500 text-2xl mr-3" />
                                <div>
                                    <p className="text-sm text-gray-600">Listes d'envies</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.totalWishlist}</p>
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <div className="flex items-center">
                                <FaExclamationTriangle className="text-yellow-500 text-2xl mr-3" />
                                <div>
                                    <p className="text-sm text-gray-600">Commandes en attente</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.pendingOrders}</p>
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <div className="flex items-center">
                                <FaEuroSign className="text-green-500 text-2xl mr-3" />
                                <div>
                                    <p className="text-sm text-gray-600">Revenus du mois</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.monthlyRevenue}€</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
