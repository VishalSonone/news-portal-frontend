import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchArticles, createArticle, updateArticle, deleteArticle, fetchCategories } from '../../services/api';
import { useAuth } from '../../context/authContext';
import { formatDate } from '../../utils/formatDate';
import Toast from '../Toast';

const ContentManagement = () => {
    const [articles, setArticles] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [showModal, setShowModal] = useState(false);
    const [editingArticle, setEditingArticle] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        summary: '',
        content: '',
        status: 'draft',
        category_id: ''
    });
    const { token } = useAuth();
    const [toast, setToast] = useState({ message: '', type: 'info', isVisible: false });

    const showNotification = (message, type = 'info') => {
        setToast({ message, type, isVisible: true });
    };

    useEffect(() => {
        loadArticles();
        loadCategories();
    }, [currentPage, token]);

    const loadArticles = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await fetchArticles(currentPage, 10, token);
            setArticles(response.items || []);
            setTotalPages(Math.ceil((response.total || 0) / (response.limit || 10)));
        } catch (err) {
            setError('Failed to load articles');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const loadCategories = async () => {
        try {
            const data = await fetchCategories();
            setCategories(data);
        } catch (err) {
            console.error('Failed to load categories', err);
        }
    };

    const handleDelete = async (articleId) => {
        try {
            await deleteArticle(articleId, token);
            await loadArticles();
            showNotification('Article deleted successfully', 'success');
        } catch (err) {
            showNotification('Failed to delete article', 'error');
            console.error(err);
        }
    };

    const handleStatusChange = async (article, newStatus) => {
        const action = newStatus === 'published' ? (article.status === 'archived' ? 'republish' : 'publish') :
            newStatus === 'rejected' ? 'reject' :
                newStatus === 'archived' ? 'archive' : 'update';

        try {
            await updateArticle(article.id, { status: newStatus }, token);
            await loadArticles();
            showNotification(`Article ${action}ed successfully`, 'success');
        } catch (err) {
            console.error(`Failed to ${action} article:`, err);
            showNotification(`Failed to ${action} article`, 'error');
        }
    };

    const handleOpenModal = (article = null) => {
        if (article) {
            setEditingArticle(article);
            setFormData({
                title: article.title,
                slug: article.slug,
                summary: article.summary || '',
                content: article.content || '',
                status: article.status,
                category_id: article.category?.id || ''
            });
        } else {
            setEditingArticle(null);
            setFormData({
                title: '',
                slug: '',
                summary: '',
                content: '',
                status: 'draft',
                category_id: ''
            });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingArticle(null);
        setFormData({
            title: '',
            slug: '',
            summary: '',
            content: '',
            status: 'draft',
            category_id: ''
        });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Auto-generate slug from title
        if (name === 'title' && !editingArticle) {
            const slug = value.toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '');
            setFormData(prev => ({ ...prev, slug }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const dataToSubmit = {
                ...formData,
                category_id: formData.category_id ? parseInt(formData.category_id) : null
            };

            if (editingArticle) {
                await updateArticle(editingArticle.id, dataToSubmit, token);
                showNotification('Article updated successfully', 'success');
            } else {
                await createArticle(dataToSubmit, token);
                showNotification('Article created successfully', 'success');
            }

            handleCloseModal();
            await loadArticles();
        } catch (err) {
            showNotification(`Failed to ${editingArticle ? 'update' : 'create'} article`, 'error');
            console.error(err);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div>
            {toast.isVisible && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast({ ...toast, isVisible: false })}
                />
            )}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Content Management</h2>
                    <p className="text-gray-600">All Articles</p>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                    <p>{error}</p>
                </div>
            )}

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Title
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Author
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Category
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Date
                            </th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {articles.map((article) => (
                            <tr key={article.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4">
                                    <div className="text-sm font-medium text-gray-900 line-clamp-2">
                                        {article.title}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-500">{article.author?.username || article.author?.email || 'Unknown'}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                        {article.category?.name || 'Uncategorized'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${article.status === 'published' ? 'bg-green-100 text-green-800' :
                                        article.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-gray-100 text-gray-800'
                                        }`}>
                                        {article.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {formatDate(article.created_at)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                    <Link
                                        to={`/article/${article.id}`}
                                        className="text-blue-600 hover:text-blue-900"
                                    >
                                        View
                                    </Link>

                                    <button
                                        onClick={() => handleOpenModal(article)}
                                        className="text-indigo-600 hover:text-indigo-900"
                                    >
                                        Edit
                                    </button>

                                    {/* Status Transition Actions */}
                                    {article.status === 'pending_review' && (
                                        <>
                                            <button
                                                onClick={() => handleStatusChange(article, 'published')}
                                                className="text-green-600 hover:text-green-900"
                                            >
                                                Publish
                                            </button>
                                            <button
                                                onClick={() => handleStatusChange(article, 'rejected')}
                                                className="text-red-600 hover:text-red-900"
                                            >
                                                Reject
                                            </button>
                                        </>
                                    )}

                                    {article.status === 'published' && (
                                        <button
                                            onClick={() => handleStatusChange(article, 'archived')}
                                            className="text-gray-600 hover:text-gray-900"
                                        >
                                            Archive
                                        </button>
                                    )}

                                    {article.status === 'archived' && (
                                        <button
                                            onClick={() => handleStatusChange(article, 'published')}
                                            className="text-green-600 hover:text-green-900"
                                        >
                                            Republish
                                        </button>
                                    )}

                                    <button
                                        onClick={() => handleDelete(article.id)}
                                        className="text-red-600 hover:text-red-900"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-center mt-6 space-x-2">
                    <button
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className={`px-4 py-2 rounded-lg ${currentPage === 1
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : 'bg-white text-gray-700 hover:bg-blue-500 hover:text-white shadow-md'
                            }`}
                    >
                        Previous
                    </button>
                    <span className="px-4 py-2 bg-blue-500 text-white rounded-lg">
                        {currentPage} / {totalPages}
                    </span>
                    <button
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className={`px-4 py-2 rounded-lg ${currentPage === totalPages
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : 'bg-white text-gray-700 hover:bg-blue-500 hover:text-white shadow-md'
                            }`}
                    >
                        Next
                    </button>
                </div>
            )}

            {/* Article Form Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <h3 className="text-2xl font-bold mb-4">
                                {editingArticle ? 'Edit Article' : 'Create New Article'}
                            </h3>
                            <form onSubmit={handleSubmit}>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Title *
                                        </label>
                                        <input
                                            type="text"
                                            name="title"
                                            value={formData.title}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Slug *
                                        </label>
                                        <input
                                            type="text"
                                            name="slug"
                                            value={formData.slug}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Summary
                                        </label>
                                        <textarea
                                            name="summary"
                                            value={formData.summary}
                                            onChange={handleInputChange}
                                            rows="2"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Content
                                        </label>
                                        <textarea
                                            name="content"
                                            value={formData.content}
                                            onChange={handleInputChange}
                                            rows="8"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Status *
                                            </label>
                                            <select
                                                name="status"
                                                value={formData.status}
                                                onChange={handleInputChange}
                                                required
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="draft">Draft</option>
                                                <option value="published">Published</option>
                                                <option value="archived">Archived</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Category
                                            </label>
                                            <select
                                                name="category_id"
                                                value={formData.category_id}
                                                onChange={handleInputChange}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">No Category</option>
                                                {categories.map(cat => (
                                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end space-x-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={handleCloseModal}
                                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                                    >
                                        {editingArticle ? 'Update' : 'Create'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ContentManagement;
