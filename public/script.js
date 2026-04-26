let currentPage = 1;
const limit = 20;

// Elements
const jobGrid = document.getElementById('job-grid');
const loadingState = document.getElementById('loading-state');
const totalJobsCount = document.getElementById('total-jobs-count');
const pageIndicator = document.getElementById('page-indicator');
const prevPageBtn = document.getElementById('prev-page');
const nextPageBtn = document.getElementById('next-page');
const applyFiltersBtn = document.getElementById('apply-filters');
const locationFilter = document.getElementById('location-filter');

// Fetch and render jobs
async function fetchJobs() {
    // Show loading
    jobGrid.innerHTML = '';
    loadingState.style.display = 'flex';

    // Get filter values
    const source = document.querySelector('input[name="source"]:checked').value;
    const location = locationFilter.value.trim();

    // Build URL
    let url = `/api/jobs?page=${currentPage}&limit=${limit}`;
    if (source) url += `&source=${source}`;
    if (location) url += `&location=${encodeURIComponent(location)}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        loadingState.style.display = 'none';

        if (data.success) {
            totalJobsCount.textContent = data.total;
            renderJobs(data.jobs);
            updatePagination(data.total);
        } else {
            showError('Failed to load jobs.');
        }
    } catch (error) {
        console.error('Error fetching jobs:', error);
        loadingState.style.display = 'none';
        showError('Network error. Please try again later.');
    }
}

function renderJobs(jobs) {
    if (jobs.length === 0) {
        jobGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-secondary);">
                <i class="fa-solid fa-folder-open" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <p>No jobs found matching your criteria.</p>
            </div>
        `;
        return;
    }

    jobGrid.innerHTML = jobs.map(job => {
        const date = new Date(job.scrapedAt).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric'
        });
        
        return `
            <div class="job-card">
                <div class="job-header">
                    <div>
                        <div class="company-name">${job.company}</div>
                        <h3 class="job-title">${job.title}</h3>
                    </div>
                    <span class="source-badge source-${job.source}">${job.source}</span>
                </div>
                
                <div class="job-meta">
                    <div class="meta-item">
                        <i class="fa-solid fa-location-dot"></i>
                        ${job.location || 'Remote'}
                    </div>
                    <div class="meta-item">
                        <i class="fa-regular fa-clock"></i>
                        ${date}
                    </div>
                </div>
                
                <a href="${job.link}" target="_blank" class="apply-btn">View Job <i class="fa-solid fa-arrow-up-right-from-square" style="font-size: 0.8em; margin-left: 0.3rem;"></i></a>
            </div>
        `;
    }).join('');
}

function updatePagination(totalJobs) {
    pageIndicator.textContent = `Page ${currentPage}`;
    
    // Disable prev button if on first page
    prevPageBtn.disabled = currentPage === 1;
    
    // Disable next button if on last page
    const totalPages = Math.ceil(totalJobs / limit);
    nextPageBtn.disabled = currentPage >= totalPages || totalJobs === 0;
}

function showError(msg) {
    jobGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: var(--danger);">
            <i class="fa-solid fa-triangle-exclamation" style="font-size: 2rem; margin-bottom: 1rem;"></i>
            <p>${msg}</p>
        </div>
    `;
}

// Event Listeners
applyFiltersBtn.addEventListener('click', () => {
    currentPage = 1;
    fetchJobs();
});

locationFilter.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        currentPage = 1;
        fetchJobs();
    }
});

prevPageBtn.addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        fetchJobs();
    }
});

nextPageBtn.addEventListener('click', () => {
    currentPage++;
    fetchJobs();
});

// Initial load
fetchJobs();
