import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ArticleCard from '../components/ArticleCard';
import Pagination from '../components/Pagination';
import { fetchArticles, fetchArticlesByCategory, searchArticles, getArticles } from '../services/api';
import { useAuth } from '../context/authContext';
import ChatBotWidget from '../components/ChatBotWidget';

const Home = () => {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [searchParams] = useSearchParams();
    const { token } = useAuth();

    const categoryId = searchParams.get('category');
    const searchQuery = searchParams.get('search');

    useEffect(() => {
        loadArticles();
    }, [currentPage, categoryId, searchQuery, token]);

    const loadArticles = async () => {
        setLoading(true);
        try {
            let response;

            if (searchQuery) {
                // Pass 'published' status to search
                response = await searchArticles(searchQuery, currentPage, 6, token, 'published');
            } else if (categoryId) {
                // Backend enforces published status for categories
                response = await fetchArticlesByCategory(categoryId, currentPage, 6, token);
            } else {
                // Explicitly request published articles for home page
                response = await getArticles({ page: currentPage, limit: 6, status: 'published' }, token);
            }

            setArticles(response.items || []);
            setTotalPages(Math.ceil((response.total || 0) / (response.limit || 6)));
        } catch (error) {
            console.error('Error loading articles:', error);
            setArticles([]);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />



            {/* Articles Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Section Header */}
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-gray-900">
                        {searchQuery ? `Search Results for "${searchQuery}"` :
                            categoryId ? 'Category Articles' : 'Latest News'}
                    </h2>
                    <div className="h-1 w-20 bg-blue-500 mt-2"></div>
                </div>

                {/* Loading State */}
                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
                    </div>
                ) : articles.length === 0 ? (
                    <div className="text-center py-20">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 mx-auto text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h3 className="text-2xl font-semibold text-gray-700 mb-2">No Articles Found</h3>
                        <p className="text-gray-500">Try adjusting your search or browse other categories.</p>
                    </div>
                ) : (
                    <>
                        {/* Articles Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {articles.map((article) => (
                                <ArticleCard key={article.id} article={article} />
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={handlePageChange}
                            />
                        )}
                    </>
                )}
            </div>

            <Footer />
            <ChatBotWidget />
        </div>
    );
};

export default Home;
