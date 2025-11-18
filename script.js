let currentView = 'formatted';
let jsonData = null;

// Fetch data from URL
async function fetchData() {
    const urlInput = document.getElementById('urlInput');
    const url = urlInput.value.trim();

    if (!url) {
        showError('Please enter a valid URL');
        return;
    }

    // Hide previous results and errors
    hideError();
    hideData();
    showLoading();

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        jsonData = await response.json();
        hideLoading();
        displayData(jsonData);
    } catch (error) {
        hideLoading();
        showError(`Failed to fetch data: ${error.message}`);
    }
}

// Display data in formatted view
function displayData(data) {
    const formattedView = document.getElementById('formattedView');
    const rawView = document.getElementById('rawView');

    // Update raw view
    rawView.querySelector('code').textContent = JSON.stringify(data, null, 2);

    // Extract unique originalSourceUrl values
    const uniqueUrls = extractUniqueUrls(data);

    // Update formatted view with URLs
    formattedView.innerHTML = '';
    formattedView.appendChild(createUrlListView(uniqueUrls));

    // Update URL count
    const urlCount = document.getElementById('urlCount');
    urlCount.textContent = `Found ${uniqueUrls.length} unique URL${uniqueUrls.length !== 1 ? 's' : ''}`;

    showData();
}

// Extract unique originalSourceUrl from document.surfaces[].images
function extractUniqueUrls(data) {
    const urls = new Set();

    try {
        // Navigate to document.surfaces
        if (data && data.document && Array.isArray(data.document.surfaces)) {
            data.document.surfaces.forEach(surface => {
                // Check if images array exists
                if (Array.isArray(surface.images)) {
                    surface.images.forEach(image => {
                        if (image.originalSourceUrl) {
                            urls.add(image.originalSourceUrl);
                        }
                    });
                }
            });
        }
    } catch (error) {
        console.error('Error extracting URLs:', error);
    }

    return Array.from(urls);
}

// Create view for URL list
function createUrlListView(urls) {
    const container = document.createElement('div');
    container.className = 'url-list-container';

    if (urls.length === 0) {
        const noData = document.createElement('div');
        noData.className = 'no-data';
        noData.textContent = 'No originalSourceUrl found in document.surfaces[].images';
        container.appendChild(noData);
        return container;
    }

    const header = document.createElement('div');
    header.className = 'url-header';
    header.innerHTML = '<h2>Unique Original Source URLs</h2><p>From document.surfaces[].images</p>';
    container.appendChild(header);

    const list = document.createElement('ul');
    list.className = 'url-list';

    urls.forEach((url, index) => {
        const listItem = document.createElement('li');
        listItem.className = 'url-item';

        const indexSpan = document.createElement('span');
        indexSpan.className = 'url-index';
        indexSpan.textContent = `${index + 1}.`;

        const urlLink = document.createElement('a');
        urlLink.href = url;
        urlLink.target = '_blank';
        urlLink.rel = 'noopener noreferrer';
        urlLink.textContent = url;
        urlLink.className = 'url-link';

        const copyBtn = document.createElement('button');
        copyBtn.className = 'copy-btn';
        copyBtn.textContent = 'Copy';
        copyBtn.onclick = (e) => {
            e.preventDefault();
            copyToClipboard(url, copyBtn);
        };

        listItem.appendChild(indexSpan);
        listItem.appendChild(urlLink);
        listItem.appendChild(copyBtn);
        list.appendChild(listItem);
    });

    container.appendChild(list);
    return container;
}

// Copy URL to clipboard
function copyToClipboard(text, button) {
    navigator.clipboard.writeText(text).then(() => {
        const originalText = button.textContent;
        button.textContent = 'Copied!';
        button.classList.add('copied');
        setTimeout(() => {
            button.textContent = originalText;
            button.classList.remove('copied');
        }, 2000);
    }).catch(err => {
        console.error('Failed to copy:', err);
        button.textContent = 'Failed';
        setTimeout(() => {
            button.textContent = 'Copy';
        }, 2000);
    });
}

// Create formatted view for arrays
function createArrayView(arr) {
    const container = document.createElement('div');
    container.className = 'array-container';

    const header = document.createElement('div');
    header.className = 'array-header';
    header.textContent = `Array (${arr.length} items)`;
    container.appendChild(header);

    arr.forEach((item, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'array-item';

        const itemHeader = document.createElement('div');
        itemHeader.className = 'item-number';
        itemHeader.textContent = `Item ${index + 1}`;
        itemDiv.appendChild(itemHeader);

        if (typeof item === 'object' && item !== null) {
            itemDiv.appendChild(createObjectView(item));
        } else {
            const value = document.createElement('div');
            value.className = 'value';
            value.textContent = String(item);
            itemDiv.appendChild(value);
        }

        container.appendChild(itemDiv);
    });

    return container;
}

// Create formatted view for objects
function createObjectView(obj) {
    const table = document.createElement('table');
    table.className = 'object-table';

    for (const [key, value] of Object.entries(obj)) {
        const row = document.createElement('tr');

        const keyCell = document.createElement('td');
        keyCell.className = 'key';
        keyCell.textContent = key;
        row.appendChild(keyCell);

        const valueCell = document.createElement('td');
        valueCell.className = 'value';

        if (typeof value === 'object' && value !== null) {
            if (Array.isArray(value)) {
                valueCell.textContent = `Array (${value.length} items)`;
                valueCell.className = 'value nested';
                valueCell.onclick = () => {
                    const detail = document.createElement('div');
                    detail.className = 'nested-detail';
                    detail.appendChild(createArrayView(value));
                    if (valueCell.querySelector('.nested-detail')) {
                        valueCell.querySelector('.nested-detail').remove();
                    } else {
                        valueCell.appendChild(detail);
                    }
                };
            } else {
                valueCell.textContent = 'Object';
                valueCell.className = 'value nested';
                valueCell.onclick = () => {
                    const detail = document.createElement('div');
                    detail.className = 'nested-detail';
                    detail.appendChild(createObjectView(value));
                    if (valueCell.querySelector('.nested-detail')) {
                        valueCell.querySelector('.nested-detail').remove();
                    } else {
                        valueCell.appendChild(detail);
                    }
                };
            }
        } else {
            valueCell.textContent = value === null ? 'null' : String(value);
        }

        row.appendChild(valueCell);
        table.appendChild(row);
    }

    return table;
}

// Toggle between formatted and raw view
function toggleView() {
    const formattedView = document.getElementById('formattedView');
    const rawView = document.getElementById('rawView');
    const toggleBtn = document.getElementById('toggleView');

    if (currentView === 'formatted') {
        formattedView.classList.add('hidden');
        rawView.classList.remove('hidden');
        toggleBtn.textContent = 'Switch to Formatted View';
        currentView = 'raw';
    } else {
        rawView.classList.add('hidden');
        formattedView.classList.remove('hidden');
        toggleBtn.textContent = 'Switch to Raw JSON';
        currentView = 'formatted';
    }
}

// Clear all data
function clearData() {
    document.getElementById('formattedView').innerHTML = '';
    document.getElementById('rawView').querySelector('code').textContent = '';
    document.getElementById('urlCount').textContent = '';
    jsonData = null;
    hideData();
    hideError();
}

// UI Helper functions
function showLoading() {
    document.getElementById('loading').classList.remove('hidden');
}

function hideLoading() {
    document.getElementById('loading').classList.add('hidden');
}

function showError(message) {
    const errorDiv = document.getElementById('error');
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
}

function hideError() {
    document.getElementById('error').classList.add('hidden');
}

function showData() {
    document.getElementById('dataContainer').classList.remove('hidden');
}

function hideData() {
    document.getElementById('dataContainer').classList.add('hidden');
}

// Allow Enter key to trigger fetch
document.getElementById('urlInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        fetchData();
    }
});

