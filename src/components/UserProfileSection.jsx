import { formatDate } from '../utils/formatDate';

const UserProfileSection = ({ user }) => {
    if (!user) return null;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <h2 className="text-lg font-bold text-gray-800">My Profile</h2>
            </div>
            <div className="p-6">
                <div className="flex items-start space-x-6">
                    <div className="flex-shrink-0">
                        <div className="h-24 w-24 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-3xl font-bold uppercase">
                            {user.username ? user.username.charAt(0) : user.email.charAt(0)}
                        </div>
                    </div>
                    <div className="flex-1 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">
                                    Username
                                </label>
                                <p className="text-lg font-semibold text-gray-900">
                                    {user.username || 'N/A'}
                                </p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">
                                    Email Address
                                </label>
                                <p className="text-lg font-semibold text-gray-900">
                                    {user.email}
                                </p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">
                                    Role
                                </label>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                                    ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                                        user.role === 'editor' ? 'bg-blue-100 text-blue-800' :
                                            user.role === 'author' ? 'bg-yellow-100 text-yellow-800' :
                                                'bg-green-100 text-green-800'}`}>
                                    {user.role}
                                </span>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">
                                    Member Since
                                </label>
                                <p className="text-gray-900">
                                    {user.created_at ? formatDate(user.created_at) : 'N/A'}
                                </p>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">
                                    User ID
                                </label>
                                <p className="text-sm font-mono text-gray-500 bg-gray-50 p-2 rounded border border-gray-200 inline-block">
                                    {user.id}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserProfileSection;
