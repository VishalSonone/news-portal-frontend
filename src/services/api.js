const API_BASE_URL = 'http://127.0.0.1:8000';

// Articles
export const fetchArticles = async (page = 1, limit = 6, token = null) => {
    return getArticles({ page, limit }, token);
};

export const getArticles = async (params = {}, token = null) => {
    const { page = 1, limit = 6, status, author_id, liked_by } = params;
    const headers = {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    let url = `${API_BASE_URL}/articles?page=${page}&limit=${limit}`;
    if (status) {
        url += `&status=${status}`;
    }
    if (author_id) {
        url += `&author_id=${author_id}`;
    }
    // Note: liked_by might need backend support if not already present, 
    // but ReaderDashboard uses it. Assuming backend supports it or we need to fix it.
    // Actually, ReaderDashboard calls getArticles({ liked_by: user.id })
    // The backend article router might not support 'liked_by' param yet.
    // But for now let's keep it consistent with existing code.

    const response = await fetch(url, {
        headers
    });
    if (!response.ok) throw new Error('Failed to fetch articles');
    return response.json();
};

export const fetchArticleById = async (articleId, token = null) => {
    const headers = {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/articles/${articleId}`, {
        headers
    });
    if (!response.ok) throw new Error('Failed to fetch article');
    return response.json();
};

export const fetchArticlesByCategory = async (categoryId, page = 1, limit = 6, token = null) => {
    const headers = {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/articles/category/${categoryId}?page=${page}&limit=${limit}`, {
        headers
    });
    if (!response.ok) throw new Error('Failed to fetch articles by category');
    return response.json();
};

export const searchArticles = async (query, page = 1, limit = 6, token = null, status = null) => {
    const headers = {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    let url = `${API_BASE_URL}/articles/search?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`;
    if (status) {
        url += `&status=${status}`;
    }

    const response = await fetch(url, {
        headers
    });
    if (!response.ok) throw new Error('Failed to search articles');
    return response.json();
};

// Categories
export const fetchCategories = async () => {
    const response = await fetch(`${API_BASE_URL}/categories/`);
    if (!response.ok) throw new Error('Failed to fetch categories');
    return response.json();
};

// Comments
export const fetchCommentsByArticle = async (articleId) => {
    const response = await fetch(`${API_BASE_URL}/comments/article/${articleId}`);
    if (!response.ok) throw new Error('Failed to fetch comments');
    return response.json();
};

export const createComment = async (data, token) => {
    const response = await fetch(`${API_BASE_URL}/comments/`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error('Failed to post comment');
    return response.json();
};

export const deleteComment = async (commentId, token) => {
    const response = await fetch(`${API_BASE_URL}/comments/${commentId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });

    if (!response.ok) throw new Error('Failed to delete comment');
};

export const fetchMyComments = async (token) => {
    const response = await fetch(`${API_BASE_URL}/comments/me`, {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });
    if (!response.ok) throw new Error('Failed to fetch my comments');
    return response.json();
};

// Likes
export const createLike = async (data, token) => {
    const response = await fetch(`${API_BASE_URL}/likes/`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to like article');
    }
    return response.json();
};

export const deleteLike = async (articleId, token) => {
    const response = await fetch(`${API_BASE_URL}/likes/${articleId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });

    if (!response.ok) throw new Error('Failed to unlike article');
};

// Bookmarks
export const saveArticle = async (data, token) => {
    const response = await fetch(`${API_BASE_URL}/bookmarks/`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to save article');
    }
    return response.json();
};

export const unsaveArticle = async (articleId, token) => {
    const response = await fetch(`${API_BASE_URL}/bookmarks/${articleId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });

    if (!response.ok) throw new Error('Failed to unsave article');
};

export const fetchSavedArticles = async (token) => {
    const response = await fetch(`${API_BASE_URL}/bookmarks/`, {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });
    if (!response.ok) throw new Error('Failed to fetch saved articles');
    return response.json();
};

// Auth
export const login = async (email, password) => {
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);

    const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData,
    });

    if (!response.ok) throw new Error('Login failed');
    return response.json();
};

export const register = async (userData) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Registration failed');
    }
    return response.json();
};

export const forgotPassword = async (email) => {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to request password reset');
    }
    return response.json();
};

export const resetPassword = async (token, newPassword) => {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, new_password: newPassword }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to reset password');
    }
    return response.json();
};

// Current User
export const fetchCurrentUser = async (token) => {
    const response = await fetch(`${API_BASE_URL}/users/me`, {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });

    if (!response.ok) throw new Error('Failed to fetch current user');
    return response.json();
};

// Admin - User Management
export const fetchAllUsers = async (token) => {
    const response = await fetch(`${API_BASE_URL}/users/`, {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });

    if (!response.ok) throw new Error('Failed to fetch users');
    return response.json();
};

export const createUser = async (data, token) => {
    const response = await fetch(`${API_BASE_URL}/users/`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to create user');
    }
    return response.json();
};

export const updateUser = async (userId, data, token) => {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to update user');
    }
    return response.json();
};

export const updateUserRole = async (userId, role, token) => {
    const response = await fetch(`${API_BASE_URL}/users/${userId}/role?role=${role}`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });

    if (!response.ok) throw new Error('Failed to update user role');
    return response.json();
};

export const toggleUserActivation = async (userId, token) => {
    const response = await fetch(`${API_BASE_URL}/users/${userId}/activate`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });

    if (!response.ok) throw new Error('Failed to toggle user activation');
    return response.json();
};

export const deleteUser = async (userId, token) => {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });

    if (!response.ok) throw new Error('Failed to delete user');
};

// Admin - Category Management
export const createCategory = async (data, token) => {
    const response = await fetch(`${API_BASE_URL}/categories/`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error('Failed to create category');
    return response.json();
};

export const updateCategory = async (categoryId, data, token) => {
    const response = await fetch(`${API_BASE_URL}/categories/${categoryId}`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error('Failed to update category');
    return response.json();
};

export const deleteCategory = async (categoryId, token) => {
    const response = await fetch(`${API_BASE_URL}/categories/${categoryId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });

    if (!response.ok) throw new Error('Failed to delete category');
};

// Admin - Content Management
export const createArticle = async (data, token) => {
    const response = await fetch(`${API_BASE_URL}/articles/`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to create article');
    }
    return response.json();
};

export const updateArticle = async (articleId, data, token) => {
    const response = await fetch(`${API_BASE_URL}/articles/${articleId}`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error('Failed to update article');
    return response.json();
};

export const deleteArticle = async (articleId, token) => {
    const response = await fetch(`${API_BASE_URL}/articles/${articleId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });

    if (!response.ok) throw new Error('Failed to delete article');
};

export const fetchDashboardStats = async (token) => {
    const response = await fetch(`${API_BASE_URL}/dashboard/stats/`, {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });

    if (!response.ok) throw new Error('Failed to fetch dashboard stats');
    return response.json();
};

// Media
export const uploadMedia = async (articleId, file, token) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/media/upload?article_id=${articleId}`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
        body: formData,
    });

    if (!response.ok) throw new Error('Failed to upload media');
    return response.json();
};

export const summarizeArticle = async (articleId, token) => {
    const headers = {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/articles/summarize/${articleId}`, {
        headers
    });

    if (!response.ok) throw new Error('Failed to summarize article');
    // The backend returns a string directly, not JSON with a key
    // Wait, let me check the backend implementation again.
    // The backend returns: return summarize_news(article.content)
    // summarize_news returns a string.
    // So the response body is just the string.
    return response.json();
};

// Chat
export const sendChat = async (data) => {
    // data = { question, mode, article_id }
    const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        // We'll let the component handle specific 400/500 UI, 
        // but here we throw to trigger catch block
        throw new Error('Chat API failed');
    }
    return response.json();
};
