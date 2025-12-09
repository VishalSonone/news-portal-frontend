import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/authContext';
import { fetchSavedArticles, fetchMyComments } from '../services/api';
import { Link } from 'react-router-dom';
import { formatDate } from '../utils/formatDate';
import DashboardPersonalSection from '../components/DashboardPersonalSection';
import UserProfileSection from '../components/UserProfileSection';

const ReaderDashboard = () => {
    const { user, token } = useAuth();
    const [stats, setStats] = useState({
        total_comments: 0,
        total_likes: 0,
        total_saved: 0
    });
    const [activeTab, setActiveTab] = useState('dashboard');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            loadDashboardData();
        }
    }, [token]);

    const loadDashboardData = async () => {
        setLoading(true);
        try {
            const [savedData, commentsData] = await Promise.all([
                fetchSavedArticles(token),
                fetchMyComments(token)
            ]);

            const validSaved = Array.isArray(savedData)
                ? savedData.filter(item => item && item.id)
                : [];
            const validComments = Array.isArray(commentsData)
                ? commentsData.filter(item => item && item.id)
                : [];

            setStats({
                total_comments: validComments.length,
                total_likes: 0,
                total_saved: validSaved.length
            });
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        } finally {
            setLoading(false);
        }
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

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="mb-8 flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Welcome, {user?.username}!</h1>
                        <p className="text-gray-600 mt-2">Manage your saved articles and comments.</p>
                    </div>
                    <div className="flex space-x-2 bg-white p-1 rounded-lg border border-gray-200">
                        <button
                            onClick={() => setActiveTab('dashboard')}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            Dashboard
                        </button>
                        <button
                            onClick={() => setActiveTab('profile')}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'profile' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            Profile
                        </button>
                    </div>
                </div>

                {activeTab === 'profile' ? (
                    <UserProfileSection user={user} />
                ) : (
                    <>
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500 uppercase font-semibold">Saved Articles</p>
                                        <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total_saved}</p>
                                    </div>
                                    <div className="bg-blue-100 p-3 rounded-full">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500 uppercase font-semibold">My Comments</p>
                                        <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total_comments}</p>
                                    </div>
                                    <div className="bg-green-100 p-3 rounded-full">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            {/* <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-red-500">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500 uppercase font-semibold">Liked Articles</p>
                                        <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total_likes}</p>
                                    </div>
                                    <div className="bg-red-100 p-3 rounded-full">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                        </svg>
                                    </div>
                                </div>
                            </div> */}
                        </div>

                        {/* Personal Section (Saved Articles & Comments) */}
                        <DashboardPersonalSection />
                    </>
                )}
            </div>
            <Footer />
        </div>
    );
};

export default ReaderDashboard;
