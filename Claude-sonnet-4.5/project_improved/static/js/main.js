// Improved JavaScript - Async Loading, Error Handling, Caching

// Module state management
const moduleState = {
    baseInfo: { loaded: false, error: false, data: null },
    shippingInfo: { loaded: false, error: false, data: null },
    paymentInfo: { loaded: false, error: false, data: null },
    operationLog: { loaded: false, error: false, data: null },
    items: { loaded: false, error: false, data: null }
};

// Client-side cache
const cache = new Map();

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    const orderId = window.ORDER_ID;
    console.log('Loading order:', orderId);
    
    // Start async loading of all modules in parallel
    loadAllModules(orderId);
});

/**
 * Load all modules asynchronously in parallel
 */
async function loadAllModules(orderId) {
    const startTime = performance.now();
    
    // Launch all requests in parallel
    const promises = [
        loadModule(orderId, 'base', renderBaseInfo),
        loadModule(orderId, 'shipping', renderShippingInfo),
        loadModule(orderId, 'payment', renderPaymentInfo),
        loadModule(orderId, 'operations', renderOperationLog),
        loadModule(orderId, 'items', renderItems)
    ];
    
    // Wait for all modules to complete (or fail)
    await Promise.allSettled(promises);
    
    const endTime = performance.now();
    console.log(`All modules loaded in ${(endTime - startTime).toFixed(2)}ms`);
}

/**
 * Generic module loader with caching and error handling
 */
async function loadModule(orderId, moduleName, renderFunction) {
    const cacheKey = `${orderId}_${moduleName}`;
    
    // Check cache first
    if (cache.has(cacheKey)) {
        console.log(`Cache hit: ${moduleName}`);
        const cachedData = cache.get(cacheKey);
        renderFunction(cachedData);
        return;
    }
    
    try {
        const response = await fetch(`/api/order/${orderId}/${moduleName}`);
        
        if (!response.ok) {
            if (response.status === 503) {
                // Service unavailable - show retry option
                const errorData = await response.json();
                handleModuleError(moduleName, errorData.error, true);
                return;
            }
            throw new Error(`HTTP ${response.status}`);
        }
        
        const data = await response.json();
        
        // Cache successful response
        cache.set(cacheKey, data);
        
        // Render module
        renderFunction(data);
        
        // Update status
        updateModuleStatus(moduleName, 'loaded');
        
    } catch (error) {
        console.error(`Error loading ${moduleName}:`, error);
        handleModuleError(moduleName, error.message, false);
    }
}

/**
 * Handle module loading errors
 */
function handleModuleError(moduleName, errorMessage, retryAvailable) {
    const moduleMap = {
        'base': 'baseInfoContent',
        'shipping': 'shippingInfoContent',
        'payment': 'paymentInfoContent',
        'operations': 'operationLogContent',
        'items': 'itemsContent'
    };
    
    const statusMap = {
        'base': 'baseStatus',
        'shipping': 'shippingStatus',
        'payment': 'paymentStatus',
        'operations': 'operationStatus',
        'items': 'itemsStatus'
    };
    
    const contentId = moduleMap[moduleName];
    const statusId = statusMap[moduleName];
    
    if (!contentId) return;
    
    const contentEl = document.getElementById(contentId);
    const statusEl = document.getElementById(statusId);
    
    // Update status
    if (statusEl) {
        statusEl.innerHTML = '<span class="status-error">⚠ Error</span>';
    }
    
    // Show error banner with optional retry
    contentEl.innerHTML = `
        <div class="error-banner" id="error-${moduleName}">
            <div class="error-message">
                ⚠️ Failed to load: ${errorMessage}
            </div>
            ${retryAvailable ? `
                <button class="retry-btn" onclick="retryModule('${moduleName}')">
                    🔄 Retry
                </button>
            ` : ''}
        </div>
    `;
    
    moduleState[moduleName + 'Info'] = { loaded: false, error: true, data: null };
}

/**
 * Retry loading a failed module
 */
function retryModule(moduleName) {
    console.log(`Retrying module: ${moduleName}`);
    
    // Clear cache for this module
    const orderId = window.ORDER_ID;
    const cacheKey = `${orderId}_${moduleName}`;
    cache.delete(cacheKey);
    
    // Show loading state again
    const moduleMap = {
        'base': 'baseInfoContent',
        'shipping': 'shippingInfoContent',
        'payment': 'paymentInfoContent',
        'operations': 'operationLogContent',
        'items': 'itemsContent'
    };
    
    const renderMap = {
        'base': renderBaseInfo,
        'shipping': renderShippingInfo,
        'payment': renderPaymentInfo,
        'operations': renderOperationLog,
        'items': renderItems
    };
    
    const contentId = moduleMap[moduleName];
    const contentEl = document.getElementById(contentId);
    
    // Show skeleton again
    contentEl.innerHTML = `
        <div class="skeleton-loader">
            <div class="skeleton-line"></div>
            <div class="skeleton-line"></div>
            <div class="skeleton-line short"></div>
        </div>
    `;
    
    // Retry loading
    loadModule(orderId, moduleName, renderMap[moduleName]);
}

/**
 * Update module status indicator
 */
function updateModuleStatus(moduleName, status) {
    const statusMap = {
        'base': 'baseStatus',
        'shipping': 'shippingStatus',
        'payment': 'paymentStatus',
        'operations': 'operationStatus',
        'items': 'itemsStatus'
    };
    
    const statusId = statusMap[moduleName];
    const statusEl = document.getElementById(statusId);
    
    if (statusEl) {
        if (status === 'loaded') {
            statusEl.innerHTML = '<span class="status-loaded">✓ Loaded</span>';
        } else if (status === 'error') {
            statusEl.innerHTML = '<span class="status-error">⚠ Error</span>';
        }
    }
}

/**
 * Render Base Information module
 */
function renderBaseInfo(moduleData) {
    const contentEl = document.getElementById('baseInfoContent');
    
    if (moduleData.error) {
        contentEl.innerHTML = `<div class="empty-state">${moduleData.error}</div>`;
        return;
    }
    
    const data = moduleData.data;
    
    if (!data || Object.keys(data).length === 0) {
        contentEl.innerHTML = '<div class="empty-state">No base information available</div>';
        return;
    }
    
    // Safely render data with validation
    const customerName = sanitizeValue(data.customer_name);
    const customerEmail = sanitizeValue(data.customer_email);
    const orderDate = sanitizeValue(data.order_date);
    const orderStatus = sanitizeValue(data.order_status);
    const totalAmount = sanitizeValue(data.total_amount);
    const currency = sanitizeValue(data.currency);
    
    contentEl.innerHTML = `
        <div class="data-field">
            <div class="data-label">Customer Name</div>
            <div class="data-value">${customerName}</div>
        </div>
        <div class="data-field">
            <div class="data-label">Customer Email</div>
            <div class="data-value">${customerEmail}</div>
        </div>
        <div class="data-field">
            <div class="data-label">Order Date</div>
            <div class="data-value">${orderDate}</div>
        </div>
        <div class="data-field">
            <div class="data-label">Status</div>
            <div class="data-value"><strong>${orderStatus}</strong></div>
        </div>
        <div class="data-field">
            <div class="data-label">Total Amount</div>
            <div class="data-value"><strong>${currency} ${totalAmount}</strong></div>
        </div>
    `;
    
    moduleState.baseInfo = { loaded: true, error: false, data: data };
}

/**
 * Render Shipping Information module
 */
function renderShippingInfo(moduleData) {
    const contentEl = document.getElementById('shippingInfoContent');
    
    if (moduleData.empty || !moduleData.data) {
        contentEl.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📦</div>No shipping information</div>';
        return;
    }
    
    if (moduleData.error) {
        contentEl.innerHTML = `<div class="empty-state">${moduleData.error}</div>`;
        return;
    }
    
    const data = moduleData.data;
    const address = data.shipping_address || {};
    
    contentEl.innerHTML = `
        <div class="data-field">
            <div class="data-label">Shipping Address</div>
            <div class="data-value">
                ${sanitizeValue(address.street)}<br>
                ${sanitizeValue(address.city)}, ${sanitizeValue(address.state)} ${sanitizeValue(address.postal_code)}<br>
                ${sanitizeValue(address.country)}
            </div>
        </div>
        <div class="data-field">
            <div class="data-label">Shipping Method</div>
            <div class="data-value">${sanitizeValue(data.shipping_method)}</div>
        </div>
        <div class="data-field">
            <div class="data-label">Tracking Number</div>
            <div class="data-value"><strong>${sanitizeValue(data.tracking_number)}</strong></div>
        </div>
        <div class="data-field">
            <div class="data-label">Carrier</div>
            <div class="data-value">${sanitizeValue(data.carrier)}</div>
        </div>
    `;
    
    moduleState.shippingInfo = { loaded: true, error: false, data: data };
}

/**
 * Render Payment Information module
 */
function renderPaymentInfo(moduleData) {
    const contentEl = document.getElementById('paymentInfoContent');
    
    if (moduleData.empty || !moduleData.data) {
        contentEl.innerHTML = '<div class="empty-state"><div class="empty-state-icon">💳</div>No payment information</div>';
        return;
    }
    
    if (moduleData.error) {
        contentEl.innerHTML = `<div class="empty-state">${moduleData.error}</div>`;
        return;
    }
    
    const data = moduleData.data;
    
    contentEl.innerHTML = `
        <div class="data-field">
            <div class="data-label">Payment Method</div>
            <div class="data-value">${sanitizeValue(data.card_type)} •••• ${sanitizeValue(data.card_last4)}</div>
        </div>
        <div class="data-field">
            <div class="data-label">Transaction ID</div>
            <div class="data-value">${sanitizeValue(data.transaction_id)}</div>
        </div>
        <div class="data-field">
            <div class="data-label">Authorization Code</div>
            <div class="data-value">${sanitizeValue(data.authorization_code)}</div>
        </div>
    `;
    
    moduleState.paymentInfo = { loaded: true, error: false, data: data };
}

/**
 * Render Operation Log module
 */
function renderOperationLog(moduleData) {
    const contentEl = document.getElementById('operationLogContent');
    
    if (moduleData.error) {
        contentEl.innerHTML = `<div class="empty-state">${moduleData.error}</div>`;
        return;
    }
    
    const logs = moduleData.data || [];
    
    if (logs.length === 0) {
        contentEl.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📜</div>No operations logged</div>';
        return;
    }
    
    const logsHtml = logs.map(log => `
        <div class="operation-log-item">
            <div class="operation-timestamp">${sanitizeValue(log.timestamp)}</div>
            <div class="operation-action">${sanitizeValue(log.action)} by ${sanitizeValue(log.user)}</div>
            <div class="operation-details">${sanitizeValue(log.details)}</div>
        </div>
    `).join('');
    
    contentEl.innerHTML = logsHtml;
    
    moduleState.operationLog = { loaded: true, error: false, data: logs };
}

/**
 * Render Items module
 */
function renderItems(moduleData) {
    const contentEl = document.getElementById('itemsContent');
    
    const items = moduleData.data || [];
    
    if (items.length === 0) {
        contentEl.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🛍️</div>No items in order</div>';
        return;
    }
    
    const itemsHtml = `
        <table class="items-table">
            <thead>
                <tr>
                    <th>SKU</th>
                    <th>Name</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Subtotal</th>
                </tr>
            </thead>
            <tbody>
                ${items.map(item => `
                    <tr>
                        <td>${sanitizeValue(item.sku)}</td>
                        <td>${sanitizeValue(item.name)}</td>
                        <td>${sanitizeValue(item.quantity)}</td>
                        <td>$${sanitizeValue(item.unit_price)}</td>
                        <td><strong>$${sanitizeValue(item.subtotal)}</strong></td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    contentEl.innerHTML = itemsHtml;
    
    moduleState.items = { loaded: true, error: false, data: items };
}

/**
 * Sanitize values for safe rendering
 */
function sanitizeValue(value) {
    if (value === null || value === undefined) {
        return 'N/A';
    }
    
    // Convert to string if not already
    const strValue = String(value);
    
    // Escape HTML
    const div = document.createElement('div');
    div.textContent = strValue;
    return div.innerHTML;
}

/**
 * Handle action button clicks
 */
function handleAction(action) {
    const actions = {
        'cancel': 'Cancel Order',
        'reship': 'Reship Order',
        'modify': 'Modify Address',
        'refund': 'Process Refund',
        'note': 'Add Internal Note'
    };
    
    const actionName = actions[action] || action;
    alert(`Action: ${actionName}\n\nThis would trigger the ${actionName} workflow.`);
    console.log(`Action triggered: ${action}`);
}
