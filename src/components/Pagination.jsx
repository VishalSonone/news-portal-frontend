const Pagination = ({ currentPage, totalPages, onPageChange }) => {
    const pages = [];

    // Generate page numbers
    for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
    }

    // Show only relevant pages (max 7 pages visible)
    const getVisiblePages = () => {
        if (totalPages <= 7) return pages;

        if (currentPage <= 4) {
            return [...pages.slice(0, 5), '...', totalPages];
        }

        if (currentPage >= totalPages - 3) {
            return [1, '...', ...pages.slice(totalPages - 5)];
        }

        return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
    };

    const visiblePages = getVisiblePages();

    return (
        <div className="flex justify-center items-center space-x-2 my-8">
            {/* Previous Button */}
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${currentPage === 1
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-white text-gray-700 hover:bg-blue-500 hover:text-white shadow-md'
                    }`}
            >
                Previous
            </button>

            {/* Page Numbers */}
            {visiblePages.map((page, index) => (
                page === '...' ? (
                    <span key={`ellipsis-${index}`} className="px-2 text-gray-500">...</span>
                ) : (
                    <button
                        key={page}
                        onClick={() => onPageChange(page)}
                        className={`w-10 h-10 rounded-lg font-medium transition-all ${currentPage === page
                                ? 'bg-blue-500 text-white shadow-lg scale-110'
                                : 'bg-white text-gray-700 hover:bg-blue-100 shadow-md'
                            }`}
                    >
                        {page}
                    </button>
                )
            ))}

            {/* Next Button */}
            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${currentPage === totalPages
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-white text-gray-700 hover:bg-blue-500 hover:text-white shadow-md'
                    }`}
            >
                Next
            </button>
        </div>
    );
};

export default Pagination;
