import { useState, useEffect } from 'react';
import { useAuth } from '../context/authContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { fetchDashboardStats, getArticles, updateArticle, createArticle, fetchCategories, uploadMedia, deleteArticle } from '../services/api';
import UserProfileSection from '../components/UserProfileSection';
import Toast from '../components/Toast';

const AuthorDashboard = () => {
    const { user, token } = useAuth();
    const [stats, setStats] = useState({
        my_articles: 0,
        pending_review: 0,
        published: 0,
        rejected: 0
    });
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeView, setActiveView] = useState('overview');
    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [articleToDelete, setArticleToDelete] = useState(null);
    const [editingArticle, setEditingArticle] = useState(null);
    const [categories, setCategories] = useState([]);
    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        summary: '',
        content: '',
        category_id: '',
        status: 'draft'
    });
    const [selectedFile, setSelectedFile] = useState(null);

    const [toast, setToast] = useState({ message: '', type: 'info', isVisible: false });

    const showNotification = (message, type = 'info') => {
        setToast({ message, type, isVisible: true });
    };

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            // Load categories first (no auth required)
            const categoriesData = await fetchCategories();
            setCategories(categoriesData);

            // Then load stats and articles
            const [statsData, articlesData] = await Promise.all([
                fetchDashboardStats(token),
                getArticles({ author_id: user.id, limit: 100 }, token)
            ]);

            // Ensure stats has default values if API returns null/undefined
            setStats(statsData || {
                my_articles: 0,
                pending_review: 0,
                published: 0,
                rejected: 0
            });
            setArticles(articlesData?.items || []);
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
            // Keep default stats on error - don't set to null
        } finally {
            setLoading(false);
        }
    };

    const handleSaveArticle = async (e) => {
        e.preventDefault();
        try {
            // Prepare data for API - convert empty category_id to null, and string to int
            const articleData = {
                ...formData,
                category_id: formData.category_id ? parseInt(formData.category_id) : null
            };

            // If editing a rejected article, set status to pending_review
            if (editingArticle && editingArticle.status === 'rejected') {
                articleData.status = 'pending_review';
            }

            let savedArticle;
            if (editingArticle) {
                savedArticle = await updateArticle(editingArticle.id, articleData, token);
            } else {
                savedArticle = await createArticle(articleData, token);
            }

            // Upload image if selected
            if (selectedFile && savedArticle) {
                await uploadMedia(savedArticle.id, selectedFile, token);
            }

            setShowModal(false);
            setEditingArticle(null);
            setFormData({
                title: '',
                slug: '',
                summary: '',
                content: '',
                category_id: '',
                status: 'draft'
            });
            setSelectedFile(null);
            loadDashboardData();
        } catch (error) {
            console.error(`Failed to ${editingArticle ? 'update' : 'create'} article:`, error);
            showNotification(`Failed to ${editingArticle ? 'update' : 'create'} article: ${error.message}`, 'error');
        }
    };

    const handleEditArticle = (article) => {
        setEditingArticle(article);
        setFormData({
            title: article.title,
            slug: article.slug,
            summary: article.summary || '',
            content: article.content || '',
            category_id: article.category?.id || '',
            status: article.status
        });
        setSelectedFile(null); // Reset file input
        setShowModal(true);
    };

    const handleSubmitForReview = async (article) => {
        try {
            await updateArticle(article.id, { status: 'pending_review' }, token);
            loadDashboardData();
            showNotification('Article submitted for review successfully', 'success');
        } catch (error) {
            console.error('Failed to submit article:', error);
            showNotification('Failed to submit article for review', 'error');
        }
    };

    const handleMoveToDraft = async (article) => {
        try {
            await updateArticle(article.id, { status: 'draft' }, token);
            loadDashboardData();
            showNotification('Article moved to draft successfully', 'success');
        } catch (error) {
            console.error('Failed to move article to draft:', error);
            showNotification('Failed to move article to draft', 'error');
        }
    };

    const handleDeleteArticle = (article) => {
        setArticleToDelete(article);
        setShowDeleteModal(true);
    };

    const confirmDeleteArticle = async () => {
        if (!articleToDelete) return;

        try {
            await deleteArticle(articleToDelete.id, token);
            loadDashboardData();
            showNotification('Article deleted successfully', 'success');
            setShowDeleteModal(false);
            setArticleToDelete(null);
        } catch (error) {
            console.error('Failed to delete article:', error);
            showNotification('Failed to delete article: ' + error.message, 'error');
            setShowDeleteModal(false);
        }
    };

    const getFilteredArticles = () => {
        switch (activeView) {
            case 'draft':
                return articles.filter(a => a.status === 'draft');
            case 'pending':
                return articles.filter(a => a.status === 'pending_review');
            case 'published':
                return articles.filter(a => a.status === 'published');
            case 'rejected':
                return articles.filter(a => a.status === 'rejected');
            default:
                return articles;
        }
    };

    const renderArticlesList = () => {
        const filteredArticles = getFilteredArticles();

        if (loading) {
            return <div className="p-8 text-center text-gray-500">Loading...</div>;
        }

        if (filteredArticles.length === 0) {
            return <div className="p-8 text-center text-gray-500">No articles found.</div>;
        }

        return (
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredArticles.map((article) => (
                            <tr key={article.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4">
                                    <div className="text-sm font-medium text-gray-900">{article.title}</div>
                                    {article.rejection_reason && (
                                        <div className="text-sm text-red-600 mt-1">
                                            <strong>Editor feedback:</strong> {article.rejection_reason}
                                        </div>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${article.status === 'published' ? 'bg-green-100 text-green-800' :
                                        article.status === 'pending_review' ? 'bg-yellow-100 text-yellow-800' :
                                            article.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                'bg-gray-100 text-gray-800'
                                        }`}>
                                        {article.status === 'pending_review' ? 'Pending Review' :
                                            article.status.charAt(0).toUpperCase() + article.status.slice(1)}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {new Date(article.created_at).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    {(article.status === 'draft' || article.status === 'rejected') && (
                                        <>
                                            <button
                                                onClick={() => article.status === 'rejected' ? handleEditArticle(article) : handleSubmitForReview(article)}
                                                className="text-blue-600 hover:text-blue-900 font-semibold mr-4"
                                            >
                                                {article.status === 'rejected' ? 'Resubmit' : 'Submit for Review'}
                                            </button>
                                            {article.status === 'draft' && (
                                                <button
                                                    onClick={() => handleDeleteArticle(article)}
                                                    className="text-red-600 hover:text-red-900 font-semibold mr-4"
                                                >
                                                    Delete
                                                </button>
                                            )}
                                        </>
                                    )}
                                    {article.status === 'pending_review' && (
                                        <button
                                            onClick={() => handleMoveToDraft(article)}
                                            className="text-gray-600 hover:text-gray-900 font-semibold"
                                        >
                                            Move to Draft
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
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
                    <h1 className="text-2xl font-bold text-gray-800">Author Dashboard</h1>
                    <div className="flex space-x-3">
                        <button
                            onClick={() => setActiveView('profile')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors border ${activeView === 'profile' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
                        >
                            My Profile
                        </button>
                        <button
                            onClick={() => setShowModal(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium transition-colors shadow-sm flex items-center"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Create New Article
                        </button>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                    <div
                        className={`bg-white rounded-xl border p-6 cursor-pointer transition-all ${activeView === 'all' ? 'border-blue-500 shadow-md ring-1 ring-blue-500' : 'border-gray-100 hover:border-blue-200 hover:shadow-md'}`}
                        onClick={() => setActiveView('all')}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">My Articles</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{stats?.my_articles || 0}</p>
                            </div>
                            <div className="bg-blue-50 rounded-lg p-3">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div
                        className={`bg-white rounded-xl border p-6 cursor-pointer transition-all ${activeView === 'published' ? 'border-green-500 shadow-md ring-1 ring-green-500' : 'border-gray-100 hover:border-green-200 hover:shadow-md'}`}
                        onClick={() => setActiveView('published')}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Published</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{stats?.published || 0}</p>
                            </div>
                            <div className="bg-green-50 rounded-lg p-3">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div
                        className={`bg-white rounded-xl border p-6 cursor-pointer transition-all ${activeView === 'pending' ? 'border-yellow-500 shadow-md ring-1 ring-yellow-500' : 'border-gray-100 hover:border-yellow-200 hover:shadow-md'}`}
                        onClick={() => setActiveView('pending')}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Pending Review</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{stats?.pending_review || 0}</p>
                            </div>
                            <div className="bg-yellow-50 rounded-lg p-3">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div
                        className={`bg-white rounded-xl border p-6 cursor-pointer transition-all ${activeView === 'rejected' ? 'border-red-500 shadow-md ring-1 ring-red-500' : 'border-gray-100 hover:border-red-200 hover:shadow-md'}`}
                        onClick={() => setActiveView('rejected')}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Rejected</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{stats?.rejected || 0}</p>
                            </div>
                            <div className="bg-red-50 rounded-lg p-3">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Articles Section */}
                {activeView !== 'overview' && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
                        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-gray-800">
                                {activeView === 'all' ? 'All Articles' :
                                    activeView === 'draft' ? 'Drafts' :
                                        activeView === 'pending' ? 'Pending Review' :
                                            activeView === 'published' ? 'Published Articles' :
                                                activeView === 'rejected' ? 'Rejected Articles' : 'Articles'}
                            </h2>
                            <button
                                onClick={() => setActiveView('overview')}
                                className="text-gray-500 hover:text-gray-900 font-medium text-sm transition-colors"
                            >
                                Back to Overview
                            </button>
                        </div>
                        {renderArticlesList()}
                    </div>
                )}

                {/* Profile Section */}
                {activeView === 'profile' && (
                    <>
                        <div className="flex justify-end mb-4">
                            <button
                                onClick={() => setActiveView('overview')}
                                className="text-gray-500 hover:text-gray-900 font-medium text-sm transition-colors flex items-center"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                                Back to Overview
                            </button>
                        </div>
                        <UserProfileSection user={user} />
                    </>
                )}

                {/* Overview Cards */}
                {activeView === 'overview' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-lg transition-shadow">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
                            <div className="space-y-3">
                                <button
                                    onClick={() => setShowModal(true)}
                                    className="w-full text-left px-4 py-3 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium transition-colors flex items-center justify-between group"
                                >
                                    <span>Create New Article</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                </button>
                                <button
                                    onClick={() => setActiveView('draft')}
                                    className="w-full text-left px-4 py-3 rounded-lg bg-yellow-50 text-yellow-700 hover:bg-yellow-100 font-medium transition-colors flex items-center justify-between group"
                                >
                                    <span>View Drafts</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                </button>
                                <button
                                    onClick={() => setActiveView('rejected')}
                                    className="w-full text-left px-4 py-3 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 font-medium transition-colors flex items-center justify-between group"
                                >
                                    <span>View Rejected Articles</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-lg transition-shadow">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Filter Articles</h3>
                            <div className="space-y-3">
                                <button
                                    onClick={() => setActiveView('all')}
                                    className="w-full text-left px-4 py-3 rounded-lg bg-gray-50 text-gray-700 hover:bg-gray-100 font-medium transition-colors flex items-center justify-between group"
                                >
                                    <span>View All Articles</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                    </svg>
                                </button>
                                <button
                                    onClick={() => setActiveView('published')}
                                    className="w-full text-left px-4 py-3 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 font-medium transition-colors flex items-center justify-between group"
                                >
                                    <span>View Published</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </button>
                                <button
                                    onClick={() => setActiveView('pending')}
                                    className="w-full text-left px-4 py-3 rounded-lg bg-yellow-50 text-yellow-700 hover:bg-yellow-100 font-medium transition-colors flex items-center justify-between group"
                                >
                                    <span>View Pending Review</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Create/Edit Article Modal */}
            {
                showModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
                        <div className="bg-white rounded-xl w-full max-w-xl p-4 my-4 shadow-2xl max-h-[90vh] overflow-y-auto">

                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-2xl font-bold text-gray-900">
                                    {editingArticle ? (editingArticle.status === 'rejected' ? 'Resubmit Article' : 'Edit Article') : 'Create New Article'}
                                </h3>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <form onSubmit={handleSaveArticle}>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                            value={formData.title}
                                            onChange={(e) => {
                                                setFormData({ ...formData, title: e.target.value });
                                                // Auto-generate slug from title only if creating new article
                                                if (!editingArticle && (!formData.slug || formData.slug === formData.title.toLowerCase().replace(/\s+/g, '-'))) {
                                                    setFormData({
                                                        ...formData,
                                                        title: e.target.value,
                                                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
                                                    });
                                                }
                                            }}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Slug *</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50"
                                            value={formData.slug}
                                            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Summary</label>
                                        <textarea
                                            rows="2"
                                            className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                            value={formData.summary}
                                            onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Content *</label>
                                        <textarea
                                            rows="8"
                                            required
                                            className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-mono text-sm"
                                            value={formData.content}
                                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                                        <select
                                            required
                                            className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                            value={formData.category_id}
                                            onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                                        >
                                            <option value="">Select a category</option>
                                            {categories.map((cat) => (
                                                <option key={cat.id} value={cat.id}>
                                                    {cat.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Featured Image</label>
                                        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-blue-400 transition-colors">
                                            <div className="space-y-1 text-center">
                                                <svg
                                                    className="mx-auto h-12 w-12 text-gray-400"
                                                    stroke="currentColor"
                                                    fill="none"
                                                    viewBox="0 0 48 48"
                                                    aria-hidden="true"
                                                >
                                                    <path
                                                        d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                                                        strokeWidth={2}
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                                <div className="flex text-sm text-gray-600">
                                                    <label
                                                        htmlFor="file-upload"
                                                        className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                                                    >
                                                        <span>Upload a file</span>
                                                        <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={(e) => setSelectedFile(e.target.files[0])} accept="image/*" />
                                                    </label>
                                                    <p className="pl-1">or drag and drop</p>
                                                </div>
                                                <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                                                {selectedFile && (
                                                    <p className="text-sm text-green-600 font-medium mt-2">Selected: {selectedFile.name}</p>
                                                )}
                                            </div>
                                        </div>
                                        {editingArticle && editingArticle.featured_image && (
                                            <div className="mt-1 flex justify-center px-4 py-3 border-2 border-gray-300 border-dashed rounded-lg">
                                                <span className="mr-2">Current image:</span>
                                                <a href={`http://localhost:8000${editingArticle.featured_image}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center">
                                                    View
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                    </svg>
                                                </a>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex justify-end space-x-3 mt-8 pt-4 border-t border-gray-100">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowModal(false);
                                            setEditingArticle(null);
                                            setFormData({
                                                title: '',
                                                slug: '',
                                                summary: '',
                                                content: '',
                                                category_id: '',
                                                status: 'draft'
                                            });
                                            setSelectedFile(null);
                                        }}
                                        className="px-5 py-2.5 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm transition-colors"
                                    >
                                        {editingArticle ? (editingArticle.status === 'rejected' ? 'Update & Resubmit' : 'Update Article') : 'Create Article'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-2xl">
                        <div className="text-center">
                            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                                <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Delete Article</h3>
                            <p className="text-sm text-gray-500 mb-6">
                                Are you sure you want to delete "{articleToDelete?.title}"? This action cannot be undone.
                            </p>
                            <div className="flex justify-center space-x-3">
                                <button
                                    onClick={() => {
                                        setShowDeleteModal(false);
                                        setArticleToDelete(null);
                                    }}
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmDeleteArticle}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition-colors"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </div >
    );
};

export default AuthorDashboard;
