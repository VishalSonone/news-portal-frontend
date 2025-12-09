import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchSavedArticles, fetchMyComments, unsaveArticle, deleteComment } from '../services/api';
import { formatDate } from '../utils/formatDate';
import { useAuth } from '../context/authContext';

const DashboardPersonalSection = () => {
    const { token } = useAuth();
    const [savedArticles, setSavedArticles] = useState([]);
    const [myComments, setMyComments] = useState([]);
    const [activeTab, setActiveTab] = useState('saved'); // 'saved' or 'comments'
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            loadData();
        } else {
            setLoading(false);
        }
    }, [token]);

    const loadData = async () => {
        setLoading(true);
        try {
            console.log('Loading personal data...');
            const [savedData, commentsData] = await Promise.all([
                fetchSavedArticles(token),
                fetchMyComments(token)
            ]);
            console.log('Saved data:', savedData);
            console.log('Comments data:', commentsData);

            const validSaved = Array.isArray(savedData)
                ? savedData.filter(item => item && item.id)
                : [];
            const validComments = Array.isArray(commentsData)
                ? commentsData.filter(item => item && item.id)
                : [];

            setSavedArticles(validSaved);
            setMyComments(validComments);
        } catch (error) {
            console.error('Error loading personal data:', error);
            setSavedArticles([]);
            setMyComments([]);
        } finally {
            setLoading(false);
        }
    };

    const handleUnsave = async (articleId) => {
        try {
            await unsaveArticle(articleId, token);
            setSavedArticles(savedArticles.filter(item => item.article_id !== articleId));
        } catch (error) {
            console.error('Error unsaving article:', error);
            alert('Failed to unsave article');
        }
    };

    const handleDeleteComment = async (commentId) => {
        try {
            await deleteComment(commentId, token);
            setMyComments(myComments.filter(comment => comment.id !== commentId));
        } catch (error) {
            console.error('Error deleting comment:', error);
            alert('Failed to delete comment');
        }
    };

    if (loading) {
        return <div className="text-center py-8">Loading personal data...</div>;
    }

    return (
        <div className="bg-white rounded-xl shadow-md overflow-hidden mt-8">
            <div className="border-b border-gray-200">
                <nav className="flex -mb-px">
                    <button
                        onClick={() => setActiveTab('saved')}
                        className={`w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm ${activeTab === 'saved'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Saved Articles
                    </button>
                    <button
                        onClick={() => setActiveTab('comments')}
                        className={`w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm ${activeTab === 'comments'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        My Comments
                    </button>
                </nav>
            </div>
            <div className="p-6">
                {activeTab === 'saved' ? (
                    <div>
                        {savedArticles.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">You haven't saved any articles yet.</p>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {savedArticles.map((bookmark) => (
                                    <div key={bookmark.id} className="border rounded-lg p-4 hover:shadow-lg transition-shadow">
                                        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
                                            {bookmark.article && bookmark.article.id ? (
                                                <Link to={`/article/${bookmark.article.id}`} className="hover:text-blue-600">
                                                    {bookmark.article.title || 'Untitled'}
                                                </Link>
                                            ) : (
                                                <span className="text-gray-500">Article Unavailable</span>
                                            )}
                                        </h3>
                                        <p className="text-sm text-gray-500 mb-4">Saved on {bookmark.created_at ? formatDate(bookmark.created_at) : 'Unknown date'}</p>
                                        <div className="flex justify-between items-center">
                                            {bookmark.article && bookmark.article.id && (
                                                <Link
                                                    to={`/article/${bookmark.article.id}`}
                                                    className="text-blue-500 hover:text-blue-700 font-medium text-sm"
                                                >
                                                    Read Article
                                                </Link>
                                            )}
                                            <button
                                                onClick={() => handleUnsave(bookmark.article_id)}
                                                className="text-red-500 hover:text-red-700 font-medium text-sm"
                                            >
                                                Unsave
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div>
                        {myComments.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">You haven't posted any comments yet.</p>
                        ) : (
                            <div className="space-y-6">
                                {myComments.map((comment) => (
                                    <div key={comment.id} className="border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                                        <div className="flex justify-between items-start mb-2">
                                            <h4 className="font-semibold text-gray-900">
                                                On: {comment.article && comment.article.id ? (
                                                    <Link to={`/article/${comment.article_id}`} className="hover:text-blue-600">{comment.article.title || 'Untitled'}</Link>
                                                ) : (
                                                    <span className="text-gray-500">Article Unavailable</span>
                                                )}
                                            </h4>
                                            <span className="text-sm text-gray-500">{comment.created_at ? formatDate(comment.created_at) : 'Unknown date'}</span>
                                        </div>
                                        <p className="text-gray-700 mb-3 bg-gray-50 p-3 rounded">{comment.content}</p>
                                        <div className="flex justify-end space-x-4">
                                            {comment.article && comment.article.id && (
                                                <Link
                                                    to={`/article/${comment.article_id}`}
                                                    className="text-blue-500 hover:text-blue-700 font-medium text-sm"
                                                >
                                                    View Article
                                                </Link>
                                            )}
                                            <button
                                                onClick={() => handleDeleteComment(comment.id)}
                                                className="text-red-500 hover:text-red-700 font-medium text-sm"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashboardPersonalSection;
