import { Link } from 'react-router-dom';
import { formatDate } from '../utils/formatDate';

const ArticleCard = ({ article }) => {
    const imageUrl = article.featured_image
        ? `http://localhost:8000${article.featured_image}`
        : 'https://via.placeholder.com/800x450/334155/ffffff?text=No+Image';

    return (
        <Link to={`/article/${article.id}`}>
            <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 h-full">
                {/* Image */}
                <div className="relative h-64 overflow-hidden">
                    <img
                        src={imageUrl}
                        alt={article.title}
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                    />
                    {/* Category Badge */}
                    {article.category && (
                        <div className="absolute top-4 left-4">
                            <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                                {article.category.name}
                            </span>
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="p-6">
                    {/* Title */}
                    <h2 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 hover:text-blue-600 transition-colors">
                        {article.title}
                    </h2>

                    {/* Summary */}
                    <p className="text-gray-600 mb-4 line-clamp-3">
                        {article.summary || 'No summary available'}
                    </p>

                    {/* Meta Info */}
                    <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-gray-200">
                        <div className="flex items-center space-x-4">
                            {/* Date */}
                            <div className="flex items-center space-x-1">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <span>{formatDate(article.created_at)}</span>
                            </div>

                            {/* Likes */}
                            <div className="flex items-center space-x-1">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                                </svg>
                                <span>{article.likes_count || 0}</span>
                            </div>
                        </div>

                        {/* Author */}
                        {article.author && (
                            <div className="flex items-center space-x-2">
                                <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                    {article.author.username?.[0]?.toUpperCase() || 'A'}
                                </div>
                                <span className="text-gray-700 font-medium">{article.author.username}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default ArticleCard;
