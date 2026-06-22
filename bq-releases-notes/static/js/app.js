document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // STATE VARIABLES
    // ==========================================================================
    let allUpdates = [];
    let filteredUpdates = [];
    let selectedUpdate = null;
    let typeFilter = 'all';
    let searchQuery = '';

    // ==========================================================================
    // DOM ELEMENTS
    // ==========================================================================
    const feedList = document.getElementById('feed-list');
    const refreshBtn = document.getElementById('refresh-btn');
    const spinnerIcon = refreshBtn.querySelector('.spinner-icon');
    const searchInput = document.getElementById('search-input');
    const clearSearchBtn = document.getElementById('clear-search-btn');
    const typeFilters = document.getElementById('type-filters');
    const loadingIndicator = document.getElementById('loading-indicator');
    const errorState = document.getElementById('error-state');
    const emptyState = document.getElementById('empty-state');
    const errorMessage = document.getElementById('error-message');
    const retryBtn = document.getElementById('retry-btn');
    const clearFiltersBtn = document.getElementById('clear-filters-btn');

    // Stats
    const statTotal = document.getElementById('stat-total').querySelector('.stat-value');
    const statFeatures = document.getElementById('stat-features').querySelector('.stat-value');
    const statAnnouncements = document.getElementById('stat-announcements').querySelector('.stat-value');
    const statIssues = document.getElementById('stat-issues').querySelector('.stat-value');

    // Modal
    const tweetModal = document.getElementById('tweet-modal');
    const tweetTextarea = document.getElementById('tweet-textarea');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const sendTweetBtn = document.getElementById('send-tweet-btn');
    const copyTweetBtn = document.getElementById('copy-tweet-btn');
    const previewUpdateTitle = document.getElementById('preview-update-title');
    const previewUpdateSnippet = document.getElementById('preview-update-snippet');
    const charProgressCircle = document.getElementById('char-progress-circle');
    const charCountText = document.getElementById('char-count-text');

    // Toast
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    // Progress Ring configurations
    const circleRadius = 10;
    const circleCircumference = 2 * Math.PI * circleRadius;
    charProgressCircle.style.strokeDasharray = `${circleCircumference} ${circleCircumference}`;
    charProgressCircle.style.strokeDashoffset = circleCircumference;

    // ==========================================================================
    // DATA FETCHING
    // ==========================================================================
    async function fetchReleases() {
        showLoadingState();
        try {
            const response = await fetch('/api/releases');
            const data = await response.json();
            
            if (data.success) {
                allUpdates = data.updates;
                updateStats();
                applyFilterAndSearch();
            } else {
                showErrorState(data.error || 'Server failed to process feed');
            }
        } catch (error) {
            showErrorState(error.message || 'Network request failed');
        }
    }

    // ==========================================================================
    // UI STATE MANAGEMENT
    // ==========================================================================
    function showLoadingState() {
        loadingIndicator.style.display = 'flex';
        feedList.style.display = 'none';
        errorState.style.display = 'none';
        emptyState.style.display = 'none';
        refreshBtn.disabled = true;
        spinnerIcon.classList.add('spinning');
    }

    function showErrorState(msg) {
        loadingIndicator.style.display = 'none';
        feedList.style.display = 'none';
        errorState.style.display = 'flex';
        emptyState.style.display = 'none';
        errorMessage.textContent = msg;
        refreshBtn.disabled = false;
        spinnerIcon.classList.remove('spinning');
    }

    function renderFeed() {
        loadingIndicator.style.display = 'none';
        errorState.style.display = 'none';
        refreshBtn.disabled = false;
        spinnerIcon.classList.remove('spinning');

        if (filteredUpdates.length === 0) {
            feedList.style.display = 'none';
            emptyState.style.display = 'flex';
            return;
        }

        emptyState.style.display = 'none';
        feedList.style.display = 'flex';
        feedList.innerHTML = '';

        filteredUpdates.forEach(update => {
            const card = document.createElement('article');
            const typeClass = `type-${update.type.toLowerCase()}`;
            card.className = `release-card ${typeClass}`;
            card.id = `update-${update.id}`;

            card.innerHTML = `
                <header class="card-header">
                    <span class="date-badge">${update.date}</span>
                    <span class="type-tag">${update.type}</span>
                </header>
                <div class="card-body">
                    ${update.html}
                </div>
                <footer class="card-footer">
                    <button class="btn-card-action btn-copy-link" data-link="${update.link}" aria-label="Copy direct link to this update">
                        <svg viewBox="0 0 24 24" width="14" height="14">
                            <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                            <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                        </svg>
                        Copy Link
                    </button>
                    <button class="btn-card-action btn-tweet-action" aria-label="Tweet about this update">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                        </svg>
                        Tweet Update
                    </button>
                </footer>
            `;

            // Attach listeners to buttons
            card.querySelector('.btn-copy-link').addEventListener('click', (e) => {
                const targetLink = e.currentTarget.getAttribute('data-link');
                copyToClipboard(targetLink, 'Link copied to clipboard!');
            });

            card.querySelector('.btn-tweet-action').addEventListener('click', () => {
                openTweetComposer(update);
            });

            feedList.appendChild(card);
        });
    }

    // ==========================================================================
    // FILTERING, SEARCH & STATS
    // ==========================================================================
    function updateStats() {
        statTotal.textContent = allUpdates.length;
        statFeatures.textContent = allUpdates.filter(u => u.type.toLowerCase() === 'feature').length;
        statAnnouncements.textContent = allUpdates.filter(u => u.type.toLowerCase() === 'announcement').length;
        statIssues.textContent = allUpdates.filter(u => u.type.toLowerCase() === 'issue').length;
    }

    function applyFilterAndSearch() {
        filteredUpdates = allUpdates.filter(update => {
            const matchesType = typeFilter === 'all' || update.type.toLowerCase() === typeFilter.toLowerCase();
            const matchesQuery = searchQuery === '' || 
                                update.text.toLowerCase().includes(searchQuery) || 
                                update.type.toLowerCase().includes(searchQuery) ||
                                update.date.toLowerCase().includes(searchQuery);
            return matchesType && matchesQuery;
        });

        renderFeed();
    }

    // ==========================================================================
    // UTILITY FUNCTIONS
    // ==========================================================================
    function copyToClipboard(text, successMsg) {
        navigator.clipboard.writeText(text).then(() => {
            showToast(successMsg);
        }).catch(err => {
            showToast('Failed to copy to clipboard');
        });
    }

    function showToast(msg) {
        toastMessage.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // ==========================================================================
    // TWEET COMPOSER MODAL
    // ==========================================================================
    function openTweetComposer(update) {
        selectedUpdate = update;
        
        // Build standard pre-filled tweet structure
        const header = `📢 BigQuery ${update.type} (${update.date}):\n\n`;
        const footer = `\n\nRead more: ${update.link}`;
        
        // Max characters for main description text
        // X counts any link as 23 characters
        const availableTextSpace = 280 - header.length - 25; // 25 to account for link + newline spacer safety
        let bodyText = update.text;
        
        if (bodyText.length > availableTextSpace) {
            bodyText = bodyText.substring(0, availableTextSpace - 3) + '...';
        }
        
        tweetTextarea.value = `${header}${bodyText}${footer}`;
        
        // Update Link Preview details
        previewUpdateTitle.textContent = `BigQuery ${update.type} Note - ${update.date}`;
        previewUpdateSnippet.textContent = update.text;
        
        // Show Modal
        tweetModal.classList.add('open');
        tweetTextarea.focus();
        updateCharCount();
    }

    function closeTweetComposer() {
        tweetModal.classList.remove('open');
        selectedUpdate = null;
    }

    function updateCharCount() {
        const text = tweetTextarea.value;
        
        // X counts any URL as exactly 23 characters
        // We replace any URL in the text with a dummy 23-char string for correct counting
        const urlRegex = /https?:\/\/[^\s]+/g;
        const processedText = text.replace(urlRegex, 'x'.repeat(23));
        
        const count = processedText.length;
        const limit = 280;
        const remaining = limit - count;
        
        charCountText.textContent = remaining;
        
        // Update SVG Progress Circle
        const percentage = Math.min(count / limit, 1);
        const offset = circleCircumference - (percentage * circleCircumference);
        charProgressCircle.style.strokeDashoffset = offset;
        
        // Visual indicator changes based on limits
        if (remaining < 0) {
            charProgressCircle.style.stroke = '#ef4444'; // Red
            charCountText.style.color = '#ef4444';
            sendTweetBtn.disabled = true;
        } else if (remaining <= 20) {
            charProgressCircle.style.stroke = '#f59e0b'; // Amber
            charCountText.style.color = '#f59e0b';
            sendTweetBtn.disabled = false;
        } else {
            charProgressCircle.style.stroke = '#1da1f2'; // Twitter Blue
            charCountText.style.color = 'var(--text-secondary)';
            sendTweetBtn.disabled = false;
        }
    }

    // ==========================================================================
    // EVENT LISTENERS
    // ==========================================================================
    refreshBtn.addEventListener('click', fetchReleases);
    retryBtn.addEventListener('click', fetchReleases);
    
    // Search
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        if (searchQuery.length > 0) {
            clearSearchBtn.style.display = 'flex';
        } else {
            clearSearchBtn.style.display = 'none';
        }
        applyFilterAndSearch();
    });

    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        clearSearchBtn.style.display = 'none';
        applyFilterAndSearch();
        searchInput.focus();
    });

    // Clear filters empty state
    clearFiltersBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        clearSearchBtn.style.display = 'none';
        typeFilter = 'all';
        
        // Reset pills UI
        typeFilters.querySelectorAll('.filter-pill').forEach(p => {
            p.classList.remove('active');
            if (p.getAttribute('data-type') === 'all') {
                p.classList.add('active');
            }
        });
        
        applyFilterAndSearch();
    });

    // Type Filter Pills
    typeFilters.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-pill')) {
            typeFilters.querySelectorAll('.filter-pill').forEach(pill => {
                pill.classList.remove('active');
            });
            e.target.classList.add('active');
            typeFilter = e.target.getAttribute('data-type');
            applyFilterAndSearch();
        }
    });

    // Modal Close
    closeModalBtn.addEventListener('click', closeTweetComposer);
    
    tweetModal.addEventListener('click', (e) => {
        if (e.target === tweetModal) {
            closeTweetComposer();
        }
    });

    // Textarea editing
    tweetTextarea.addEventListener('input', updateCharCount);

    // Modal Action Buttons
    copyTweetBtn.addEventListener('click', () => {
        copyToClipboard(tweetTextarea.value, 'Tweet copied to clipboard!');
    });

    sendTweetBtn.addEventListener('click', () => {
        const text = tweetTextarea.value;
        const xUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`;
        window.open(xUrl, '_blank', 'noopener,noreferrer');
        closeTweetComposer();
    });

    // Initial Fetch
    fetchReleases();
});
