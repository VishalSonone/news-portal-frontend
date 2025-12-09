import { useState, useEffect } from 'react';
import { useAuth } from '../context/authContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { fetchDashboardStats, getArticles, updateArticle } from '../services/api';
import Toast from '../components/Toast';
import DashboardPersonalSection from '../components/DashboardPersonalSection';
import UserProfileSection from '../components/UserProfileSection';

const EditorDashboard = () => {
    const { user, token } = useAuth();
    const [stats, setStats] = useState({
        pending_reviews: 0,
        published_today: 0,
        total_categories: 0
    });
    const [activeSection, setActiveSection] = useState('dashboard');
    const [pendingArticles, setPendingArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedArticle, setSelectedArticle] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [showRejectModal, setShowRejectModal] = useState(false);

    const [toast, setToast] = useState({ message: '', type: 'info', isVisible: false });

    const showNotification = (message, type = 'info') => {
        setToast({ message, type, isVisible: true });
    };

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            const [statsData, articlesData] = await Promise.all([
                fetchDashboardStats(token),
                getArticles({ status: 'pending_review', limit: 100 }, token) // Fetch pending reviews
            ]);
            setStats(statsData);
            setPendingArticles(articlesData.items || []);
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePublish = async (article) => {
        try {
            await updateArticle(article.id, { status: 'published', publish_at: new Date().toISOString() }, token);
            loadDashboardData(); // Refresh data
            showNotification('Article published successfully', 'success');
        } catch (error) {
            console.error('Failed to publish article:', error);
            showNotification('Failed to publish article', 'error');
        }
    };

    const handleRejectClick = (article) => {
        setSelectedArticle(article);
        setRejectionReason('');
        setShowRejectModal(true);
    };

    const handleRejectConfirm = async () => {
        if (!rejectionReason.trim()) {
            showNotification('Please provide a reason for rejection', 'warning');
            return;
        }
        try {
            await updateArticle(selectedArticle.id, {
                status: 'rejected',
                rejection_reason: rejectionReason
            }, token);
            setShowRejectModal(false);
            setSelectedArticle(null);
            loadDashboardData(); // Refresh data
            showNotification('Article returned to author', 'success');
        } catch (error) {
            console.error('Failed to return article:', error);
            showNotification('Failed to return article', 'error');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Toast Notification */}

                {toast.isVisible && (
                    <Toast
                        message={toast.message}
                        type={toast.type}
                        onClose={() => setToast({ ...toast, isVisible: false })}
                    />
                )}

                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold text-gray-800">Editor Dashboard</h1>
                    <div className="flex space-x-2 bg-white p-1 rounded-lg border border-gray-200">
                        <button
                            onClick={() => setActiveSection('dashboard')}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeSection === 'dashboard' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            Dashboard
                        </button>
                        <button
                            onClick={() => setActiveSection('profile')}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeSection === 'profile' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            Profile
                        </button>
                    </div>
                </div>

                {activeSection === 'profile' ? (
                    <UserProfileSection user={user} />
                ) : (
                    <>

                        {/* Quick Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                            <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Pending Reviews</p>
                                        <p className="text-3xl font-bold text-gray-900 mt-1">{stats.pending_reviews}</p>
                                    </div>
                                    <div className="bg-yellow-50 rounded-lg p-3">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Published Today</p>
                                        <p className="text-3xl font-bold text-gray-900 mt-1">{stats.published_today}</p>
                                    </div>
                                    <div className="bg-green-50 rounded-lg p-3">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Total Categories</p>
                                        <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total_categories}</p>
                                    </div>
                                    <div className="bg-blue-50 rounded-lg p-3">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Review Section */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
                            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                                <h2 className="text-lg font-bold text-gray-800">Pending Reviews</h2>
                                <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                    {pendingArticles.length} Pending
                                </span>
                            </div>

                            {loading ? (
                                <div className="p-8 text-center text-gray-500">Loading...</div>
                            ) : pendingArticles.length === 0 ? (
                                <div className="p-8 text-center text-gray-500">No articles pending review.</div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Author</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {pendingArticles.map((article) => (
                                                <tr key={article.id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-gray-900">{article.title}</div>
                                                        <div className="text-sm text-gray-500">{article.slug}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900">{article.author?.username || 'Unknown'}</div>
                                                        <div className="text-sm text-gray-500">{article.author?.email}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {new Date(article.created_at).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                                                        <button
                                                            onClick={() => handlePublish(article)}
                                                            className="text-green-600 hover:text-green-900 font-semibold"
                                                        >
                                                            Publish
                                                        </button>
                                                        <button
                                                            onClick={() => handleRejectClick(article)}
                                                            className="text-red-600 hover:text-red-900 font-semibold"
                                                        >
                                                            Return to Author
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* Published Content Link */}
                        <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow mb-10">
                            <div className="flex items-center space-x-4 mb-4">
                                <div className="bg-green-50 rounded-lg p-3">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900">Published Content</h3>
                            </div>
                            <p className="text-gray-600 mb-4">View and manage all published articles</p>
                            <button
                                onClick={() => window.location.href = '/'}
                                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors w-full"
                            >
                                View Published
                            </button>
                        </div>

                        {/* Personal Section */}
                        <DashboardPersonalSection />
                    </>
                )}
            </div>

            {/* Rejection Modal */}
            {showRejectModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h3 className="text-lg font-bold mb-4">Return Article to Author</h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Please provide a reason or feedback for the author. The article status will be changed back to "Draft".
                        </p>
                        <textarea
                            className="w-full border rounded-lg p-3 mb-4 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                            rows="4"
                            placeholder="Enter feedback here..."
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                        ></textarea>
                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={() => setShowRejectModal(false)}
                                className="px-4 py-2 text-gray-600 hover:text-gray-800"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleRejectConfirm}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                            >
                                Return Article
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
};

export default EditorDashboard;
