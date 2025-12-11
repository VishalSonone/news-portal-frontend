import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { fetchArticleById, fetchCommentsByArticle, createComment, createLike, deleteLike, saveArticle, unsaveArticle, fetchSavedArticles, deleteComment, summarizeArticle } from '../services/api';
import { formatDate } from '../utils/formatDate';
import { useAuth } from '../context/authContext';
import ChatBotWidget from '../components/ChatBotWidget';

const ArticleDetail = () => {
    const { id } = useParams();
    const [article, setArticle] = useState(null);
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newComment, setNewComment] = useState('');
    const [submittingComment, setSubmittingComment] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const { token, user } = useAuth();
    const [showSummarizeModal, setShowSummarizeModal] = useState(false);
    const [summaryContent, setSummaryContent] = useState('');
    const [summarizing, setSummarizing] = useState(false);

    useEffect(() => {
        loadArticle();
        loadComments();
    }, [id, token]);

    const loadArticle = async () => {
        setLoading(true);
        try {
            const data = await fetchArticleById(id, token);
            setArticle(data);
            if (token) {
                const saved = await fetchSavedArticles(token);
                setIsSaved(saved.some(b => b.article_id === id));
            }
        } catch (error) {
            console.error('Error loading article:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadComments = async () => {
        try {
            const data = await fetchCommentsByArticle(id);
            setComments(data);
        } catch (error) {
            console.error('Error loading comments:', error);
        }
    };

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setSubmittingComment(true);
        try {
            await createComment({ content: newComment, article_id: id }, token);
            setNewComment('');
            loadComments(); // Refresh comments
        } catch (error) {
            console.error('Error submitting comment:', error);
            alert('Failed to submit comment. Please try again.');
        } finally {
            setSubmittingComment(false);
        }
    };

    const handleDeleteComment = async (commentId) => {
        try {
            await deleteComment(commentId, token);
            setComments(comments.filter(comment => comment.id !== commentId));
        } catch (error) {
            console.error('Error deleting comment:', error);
            alert('Failed to delete comment');
        }
    };

    const handleLikeToggle = async () => {
        if (!token) {
            alert('Please login to like articles');
            return;
        }

        try {
            // Try to like
            await createLike({ article_id: id }, token);
            // If successful, update article with new count (optimistic or refetch)
            loadArticle();
        } catch (error) {
            // If already liked, try to unlike (toggle behavior)
            // The error object from api.js is new Error(error.detail || ...)
            // So we check error.message
            if (error.message && error.message.includes('Already liked')) {
                try {
                    await deleteLike(id, token);
                    loadArticle();
                } catch (unlikeError) {
                    console.error('Error unliking:', unlikeError);
                }
            } else {
                console.error('Error liking:', error);
                alert('Failed to like article: ' + error.message);
            }
        }
    };

    const handleSaveToggle = async () => {
        if (!token) {
            alert('Please login to save articles');
            return;
        }

        try {
            if (isSaved) {
                await unsaveArticle(id, token);
                setIsSaved(false);
            } else {
                await saveArticle({ article_id: id }, token);
                setIsSaved(true);
            }
        } catch (error) {
            console.error('Error toggling save:', error);
            alert('Failed to update save status');
        }
    };

    const handleSummarize = async () => {
        setSummarizing(true);
        setShowSummarizeModal(true);
        try {
            const summary = await summarizeArticle(id, token);
            setSummaryContent(summary);
        } catch (error) {
            console.error('Error summarizing article:', error);
            setSummaryContent('Failed to generate summary. Please try again.');
        } finally {
            setSummarizing(false);
        }
    };

    const closeSummarizeModal = () => {
        setShowSummarizeModal(false);
        setSummaryContent('');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="flex justify-center items-center py-20">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
                </div>
            </div>
        );
    }

    if (!article) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-4xl mx-auto px-4 py-20 text-center">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">Article Not Found</h1>
                    <Link to="/" className="text-blue-500 hover:underline">Go back to home</Link>
                </div>
            </div>
        );
    }

    const imageUrl = article.featured_image
        ? `http://localhost:8000${article.featured_image}`
        : 'https://via.placeholder.com/1200x600/334155/ffffff?text=No+Image';

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            {/* Article Header */}
            <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Breadcrumb */}
                <nav className="mb-6">
                    <Link to="/" className="text-blue-500 hover:underline">Home</Link>
                    <span className="mx-2 text-gray-400">/</span>
                    {article.category && (
                        <>
                            <Link to={`/?category=${article.category.id}`} className="text-blue-500 hover:underline">
                                {article.category.name}
                            </Link>
                            <span className="mx-2 text-gray-400">/</span>
                        </>
                    )}
                    <span className="text-gray-600">Article</span>
                </nav>

                {/* Category Badge */}
                {article.category && (
                    <div className="mb-4">
                        <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                            {article.category.name}
                        </span>
                    </div>
                )}

                {/* Title */}
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
                    {article.title}
                </h1>

                {/* Meta Info */}
                <div className="flex items-center space-x-6 text-gray-600 mb-8 pb-6 border-b border-gray-200">
                    {/* Author */}
                    {article.author && (
                        <div className="flex items-center space-x-2">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                                {article.author.username?.[0]?.toUpperCase() || 'A'}
                            </div>
                            <div>
                                <p className="font-semibold text-gray-900">{article.author.username}</p>
                                <p className="text-sm text-gray-500">Author</p>
                            </div>
                        </div>
                    )}

                    {/* Date */}
                    <div className="flex items-center space-x-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>{formatDate(article.created_at)}</span>
                    </div>

                    {/* Likes and Save */}
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={handleSummarize}
                            className="flex items-center space-x-2 px-4 py-2 rounded-full bg-purple-50 text-purple-600 hover:bg-purple-100 transition-colors"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            <span>Summarize</span>
                        </button>

                        <button
                            onClick={handleLikeToggle}
                            className="flex items-center space-x-2 hover:text-red-600 transition-colors focus:outline-none"
                            title="Toggle Like"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                            </svg>
                            <span className="font-semibold">{article.likes_count || 0} likes</span>
                        </button>

                        <button
                            onClick={handleSaveToggle}
                            className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-colors ${isSaved
                                ? 'bg-blue-50 text-blue-600'
                                : 'bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                                }`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill={isSaved ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                            </svg>
                            <span>{isSaved ? 'Saved' : 'Save'}</span>
                        </button>
                    </div>
                </div>

                {/* Featured Image */}
                <div className="mb-8 rounded-xl overflow-hidden shadow-2xl">
                    <img
                        src={imageUrl}
                        alt={article.title}
                        className="w-full h-auto"
                    />
                </div>

                {/* Summary */}
                {article.summary && (
                    <div className="bg-blue-50 border-l-4 border-blue-500 p-6 mb-8 rounded-r-lg">
                        <p className="text-lg text-gray-700 italic">{article.summary}</p>
                    </div>
                )}

                {/* Content */}
                <div className="prose prose-lg max-w-none mb-12">
                    <div
                        className="text-gray-800 leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: article.content || '<p>No content available</p>' }}
                    />
                </div>

                {/* Comments Section */}
                <div className="mt-12 pt-8 border-t border-gray-200">
                    <h2 className="text-3xl font-bold text-gray-900 mb-6">
                        Comments ({comments.length})
                    </h2>

                    {/* Comment Form */}
                    {token ? (
                        <form onSubmit={handleCommentSubmit} className="mb-8">
                            <div className="mb-4">
                                <label htmlFor="comment" className="block text-gray-700 font-bold mb-2">Add a comment</label>
                                <textarea
                                    id="comment"
                                    rows="4"
                                    className="w-full px-3 py-2 text-gray-700 border rounded-lg focus:outline-none focus:border-blue-500"
                                    placeholder="Write your comment here..."
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    required
                                ></textarea>
                            </div>
                            <button
                                type="submit"
                                disabled={submittingComment}
                                className={`bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline ${submittingComment ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                {submittingComment ? 'Posting...' : 'Post Comment'}
                            </button>
                        </form>
                    ) : (
                        <div className="mb-8 bg-yellow-50 border-l-4 border-yellow-400 p-4">
                            <p className="text-yellow-700">
                                Please <Link to="/login" className="font-bold underline">login</Link> to leave a comment.
                            </p>
                        </div>
                    )}

                    {comments.length === 0 ? (
                        <div className="text-center py-8 bg-gray-100 rounded-lg">
                            <p className="text-gray-500">No comments yet. Be the first to comment!</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {comments.map((comment) => (
                                <div key={comment.id} className="bg-white p-6 rounded-lg shadow-md">
                                    <div className="flex items-start space-x-4">
                                        <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                                            {comment.user?.username?.[0]?.toUpperCase() || 'U'}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center space-x-2">
                                                    <p className="font-semibold text-gray-900">{comment.user?.username || 'Anonymous'}</p>
                                                    <span className="text-gray-400">•</span>
                                                    <p className="text-sm text-gray-500">{formatDate(comment.created_at)}</p>
                                                </div>
                                                {user && (user.id === comment.user_id || user.role === 'admin' || user.role === 'editor') && (
                                                    <button
                                                        onClick={() => handleDeleteComment(comment.id)}
                                                        className="text-red-500 hover:text-red-700 text-sm font-medium"
                                                    >
                                                        Delete
                                                    </button>
                                                )}
                                            </div>
                                            <p className="text-gray-700">{comment.content}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </article>

            <Footer />

            {/* Summarize Modal */}
            {showSummarizeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
                    <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] flex flex-col">
                        <div className="flex justify-between items-center p-6 border-b">
                            <h3 className="text-2xl font-bold text-gray-900">Article Summary</h3>
                            <button onClick={closeSummarizeModal} className="text-gray-400 hover:text-gray-500">
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto">
                            {summarizing ? (
                                <div className="flex flex-col items-center justify-center py-8">
                                    <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-purple-500 mb-4"></div>
                                    <p className="text-gray-600">Generating summary...</p>
                                </div>
                            ) : (
                                <div className="prose prose-lg max-w-none">
                                    <p className="text-gray-800 leading-relaxed">{summaryContent}</p>
                                </div>
                            )}
                        </div>
                        <div className="p-6 border-t bg-gray-50 rounded-b-lg flex justify-end">
                            <button
                                onClick={closeSummarizeModal}
                                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <ChatBotWidget />
        </div>
    );
};

export default ArticleDetail;
