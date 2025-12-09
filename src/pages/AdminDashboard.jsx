import { useState, useEffect } from 'react';
import { useAuth } from '../context/authContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import UserManagement from '../components/admin/UserManagement';
import CategoryManagement from '../components/admin/CategoryManagement';
import ContentManagement from '../components/admin/ContentManagement';
import DashboardPersonalSection from '../components/DashboardPersonalSection';
import UserProfileSection from '../components/UserProfileSection';
import { fetchDashboardStats } from '../services/api';
import { Link } from 'react-router-dom';
import Toast from '../components/Toast';

const AdminDashboard = () => {
    const { user, token } = useAuth();
    const [activeSection, setActiveSection] = useState('overview');
    const [stats, setStats] = useState({
        total_users: '-',
        total_articles: '-',
        total_categories: '-'
    });
    const [showToast, setShowToast] = useState(true);

    useEffect(() => {
        if (activeSection === 'overview') {
            loadStats();
        }
    }, [activeSection, token]);

    const loadStats = async () => {
        try {
            const data = await fetchDashboardStats(token);
            if (data) {
                setStats({
                    total_users: data.total_users || '-',
                    total_articles: data.total_articles || '-',
                    total_categories: data.total_categories || '-'
                });
            }
        } catch (error) {
            console.error('Failed to load dashboard stats:', error);
        }
    };

    const renderContent = () => {
        switch (activeSection) {
            case 'users':
                return <UserManagement />;
            case 'content':
                return <ContentManagement />;
            case 'categories':
                return <CategoryManagement />;
            case 'profile':
                return <UserProfileSection user={user} />;
            default:
                return (
                    <>
                        {/* Toast Notification */}
                        {showToast && (
                            <Toast
                                message={`Welcome back, ${user?.username || user?.email}!`}
                                type="info"
                                onClose={() => setShowToast(false)}
                            />
                        )}

                        <div className="flex justify-between items-center mb-8">
                            <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
                        </div>

                        {/* Quick Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                            <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Total Users</p>
                                        <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total_users}</p>
                                    </div>
                                    <div className="bg-blue-50 rounded-lg p-3">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Total Articles</p>
                                        <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total_articles}</p>
                                    </div>
                                    <div className="bg-green-50 rounded-lg p-3">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Categories</p>
                                        <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total_categories}</p>
                                    </div>
                                    <div className="bg-yellow-50 rounded-lg p-3">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Action Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                            <button
                                onClick={() => setActiveSection('users')}
                                className="group bg-white rounded-xl border border-gray-100 p-6 hover:border-blue-200 hover:shadow-lg transition-all text-left"
                            >
                                <div className="flex items-center space-x-4 mb-4">
                                    <div className="bg-blue-50 group-hover:bg-blue-100 rounded-lg p-3 transition-colors">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-700 transition-colors">User Management</h3>
                                </div>
                                <p className="text-gray-500 text-sm mb-6">Manage users, roles, and permissions</p>
                                <div className="text-blue-600 font-medium text-sm flex items-center group-hover:translate-x-1 transition-transform">
                                    Manage Users
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </button>

                            <button
                                onClick={() => setActiveSection('content')}
                                className="group bg-white rounded-xl border border-gray-100 p-6 hover:border-green-200 hover:shadow-lg transition-all text-left"
                            >
                                <div className="flex items-center space-x-4 mb-4">
                                    <div className="bg-green-50 group-hover:bg-green-100 rounded-lg p-3 transition-colors">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-green-700 transition-colors">Content Management</h3>
                                </div>
                                <p className="text-gray-500 text-sm mb-6">Review and moderate all articles</p>
                                <div className="text-green-600 font-medium text-sm flex items-center group-hover:translate-x-1 transition-transform">
                                    View Articles
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </button>

                            <button
                                onClick={() => setActiveSection('categories')}
                                className="group bg-white rounded-xl border border-gray-100 p-6 hover:border-yellow-200 hover:shadow-lg transition-all text-left"
                            >
                                <div className="flex items-center space-x-4 mb-4">
                                    <div className="bg-yellow-50 group-hover:bg-yellow-100 rounded-lg p-3 transition-colors">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-yellow-700 transition-colors">Category Management</h3>
                                </div>
                                <p className="text-gray-500 text-sm mb-6">Create and manage article categories</p>
                                <div className="text-yellow-600 font-medium text-sm flex items-center group-hover:translate-x-1 transition-transform">
                                    Manage Categories
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </button>

                            <button
                                onClick={() => setActiveSection('profile')}
                                className="group bg-white rounded-xl border border-gray-100 p-6 hover:border-purple-200 hover:shadow-lg transition-all text-left"
                            >
                                <div className="flex items-center space-x-4 mb-4">
                                    <div className="bg-purple-50 group-hover:bg-purple-100 rounded-lg p-3 transition-colors">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-purple-700 transition-colors">My Profile</h3>
                                </div>
                                <p className="text-gray-500 text-sm mb-6">View your account details</p>
                                <div className="text-purple-600 font-medium text-sm flex items-center group-hover:translate-x-1 transition-transform">
                                    View Profile
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </button>
                        </div>

                        {/* Personal Section */}
                        <DashboardPersonalSection />
                    </>
                );
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Breadcrumb / Back Button */}
                {activeSection !== 'overview' && (
                    <button
                        onClick={() => setActiveSection('overview')}
                        className="mb-6 flex items-center text-gray-500 hover:text-gray-900 font-medium transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back to Dashboard
                    </button>
                )}

                {renderContent()}
            </div>

            <Footer />
        </div>
    );
};

export default AdminDashboard;
