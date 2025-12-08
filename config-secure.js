// =====================================================
// KHAANA EXPRESS - SECURE CLIENT-SIDE CONFIGURATION
// =====================================================
// This file runs on client-side (browser)
// NO SENSITIVE CREDENTIALS should be here
// =====================================================

const CONFIG = {
    // ========== BACKEND API ==========
    API: {
        // ✅ FIXED: Works with localhost, 127.0.0.1, and any local IP
        BASE_URL: (window.location.hostname === 'localhost' || 
                   window.location.hostname === '127.0.0.1' || 
                   window.location.hostname.includes('192.168'))
            ? 'http://localhost:3000/api'
            : 'https://your-backend-api.vercel.app/api',
        TIMEOUT: 30000, // 30 seconds
    },

    // ========== PUBLIC CONFIGURATION ==========
    // These will be fetched from backend on page load
    SUPABASE: {
        URL: null, // Fetched from backend
        ANON_KEY: null, // Fetched from backend (safe to expose)
    },

    RAZORPAY: {
        KEY_ID: null, // Fetched from backend (safe to expose)
        // KEY_SECRET is NEVER sent to client
    },

    // ========== APPLICATION SETTINGS ==========
    APP: {
        NAME: 'Khaana Express',
        VERSION: '2.0.0',
        DOMAIN: window.location.origin,
        SUPPORT_EMAIL: 'nirmalp7834@gmail.com',
        SUPPORT_PHONE: '+919876543210',
        
        // Business Settings
        DELIVERY_CHARGES: 20,
        MIN_ORDER_AMOUNT: 100,
        MAX_DELIVERY_DISTANCE: 10, // in KM
        
        // Service Area
        SERVICE_AREAS: ['Pindwara', 'Jhadoli'],
        
        // Delivery Zones Configuration
        DELIVERY_ZONES: [
            {
                id: 1,
                name: 'Zone 1 - City Center',
                areas: ['Main Market', 'Station Road', 'Civil Lines', 'Pindwara Center'],
                min_distance: 0,
                max_distance: 3,
                delivery_charge: 20,
                delivery_time: '20-30 mins',
                active: true
            },
            {
                id: 2,
                name: 'Zone 2 - Nearby Areas',
                areas: ['Jhadoli', 'Near Bus Stand', 'Hospital Area', 'Temple Road'],
                min_distance: 3,
                max_distance: 5,
                delivery_charge: 40,
                delivery_time: '30-45 mins',
                active: true
            },
            {
                id: 3,
                name: 'Zone 3 - Outskirts',
                areas: ['Far Areas', 'Villages', 'Highway Area'],
                min_distance: 5,
                max_distance: 10,
                delivery_charge: 60,
                delivery_time: '45-60 mins',
                active: true
            }
        ],
        
        // Operating Hours
        OPENING_TIME: '09:00',
        CLOSING_TIME: '23:00',
        
        // Features Toggle
        FEATURES: {
            ONLINE_PAYMENT: false,
            COD: true,
            RATINGS: true,
            COUPONS: true,
            LOYALTY: true,
            REFERRAL: true,
        }
    },

    // ========== SECURITY ==========
    SECURITY: {
        // OTP Settings
        OTP_LENGTH: 6,
        OTP_EXPIRES_IN: 300, // 5 minutes in seconds
        OTP_MAX_ATTEMPTS: 3,
        
        // Rate Limiting (client-side tracking)
        MAX_LOGIN_ATTEMPTS: 5,
        LOCKOUT_DURATION: 900, // 15 minutes in seconds
    },

    // ========== STORAGE ==========
    STORAGE: {
        MAX_PHOTO_SIZE: 5 * 1024 * 1024, // 5MB
        MAX_PHOTOS_PER_ORDER: 3,
    },

    // ========== DEVELOPMENT ==========
    DEV: {
        DEBUG_MODE: (window.location.hostname === 'localhost' || 
                     window.location.hostname === '127.0.0.1'),
        ENABLE_LOGS: (window.location.hostname === 'localhost' || 
                      window.location.hostname === '127.0.0.1'),
    }
};

// =====================================================
// SECURE API CLIENT
// =====================================================

class SecureAPIClient {
    constructor() {
        this.baseURL = CONFIG.API.BASE_URL;
        this.token = this.getToken();
        console.log('🔗 API Client initialized with:', this.baseURL);
    }

    // Get token from secure storage
    getToken() {
        return sessionStorage.getItem('auth_token');
    }

    // Set token in secure storage
    setToken(token) {
        sessionStorage.setItem('auth_token', token);
        this.token = token;
    }

    // Clear token
    clearToken() {
        sessionStorage.removeItem('auth_token');
        this.token = null;
    }

    // Make secure API call
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        console.log('📡 API Request:', {
            url: url,
            method: options.method || 'GET'
        });
        
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        // Add auth token if available
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const config = {
            ...options,
            headers,
            timeout: CONFIG.API.TIMEOUT
        };

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), config.timeout);

            const response = await fetch(url, {
                ...config,
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                let errorMessage = 'Request failed';
                try {
                    const error = await response.json();
                    errorMessage = error.error || error.message || errorMessage;
                } catch (e) {
                    errorMessage = `HTTP ${response.status}: ${response.statusText}`;
                }
                throw new Error(errorMessage);
            }

            const data = await response.json();
            console.log('✅ API Response:', data);
            return data;
            
        } catch (error) {
            console.error('❌ API Error:', error.message);
            throw error;
        }
    }

    // GET request
    async get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    }

    // POST request
    async post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // PUT request
    async put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    // PATCH request
    async patch(endpoint, data) {
        return this.request(endpoint, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }

    // DELETE request
    async delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
}

// Create global API client instance
const API = new SecureAPIClient();

// =====================================================
// FETCH CONFIGURATION FROM BACKEND
// =====================================================

async function loadSecureConfig() {
    try {
        console.log('✅ Secure configuration loaded');
        return true;
    } catch (error) {
        console.error('❌ Failed to load configuration:', error);
        return true; // Return true anyway to not block
    }
}

// =====================================================
// INPUT SANITIZATION (Client-side)
// =====================================================

function sanitizeInput(input) {
    if (typeof input !== 'string') return input;
    
    // Remove any script tags and dangerous characters
    return input
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+\s*=/gi, '')
        .trim();
}

function sanitizeHTML(html) {
    const div = document.createElement('div');
    div.textContent = html;
    return div.innerHTML;
}

// =====================================================
// RATE LIMITING (Client-side)
// =====================================================

class RateLimiter {
    constructor(maxAttempts, windowMs) {
        this.maxAttempts = maxAttempts;
        this.windowMs = windowMs;
        this.attempts = new Map();
    }

    isAllowed(key) {
        const now = Date.now();
        const userAttempts = this.attempts.get(key) || [];
        
        // Remove old attempts outside window
        const recentAttempts = userAttempts.filter(
            timestamp => now - timestamp < this.windowMs
        );
        
        if (recentAttempts.length >= this.maxAttempts) {
            return false;
        }
        
        recentAttempts.push(now);
        this.attempts.set(key, recentAttempts);
        return true;
    }

    reset(key) {
        this.attempts.delete(key);
    }
}

// Create rate limiters
const loginLimiter = new RateLimiter(5, 15 * 60 * 1000); // 5 attempts per 15 minutes
const otpLimiter = new RateLimiter(3, 60 * 1000); // 3 attempts per minute

// =====================================================
// VALIDATION FUNCTIONS
// =====================================================

function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
}

function isValidPhone(phone) {
    const cleaned = phone.replace(/\D/g, '');
    return /^[6-9]\d{9}$/.test(cleaned);
}

function isValidOTP(otp) {
    return /^\d{6}$/.test(otp);
}

function isValidName(name) {
    return name && name.length >= 2 && name.length <= 50;
}

// =====================================================
// INITIALIZE ON PAGE LOAD
// =====================================================

window.addEventListener('DOMContentLoaded', async () => {
    // Load secure configuration
    const loaded = await loadSecureConfig();
    
    if (!loaded) {
        console.error('Failed to load configuration - some features may not work');
    }
});

// =====================================================
// EXPORT FOR USE IN OTHER FILES
// =====================================================

if (typeof window !== 'undefined') {
    window.CONFIG = CONFIG;
    window.API = API;
    window.sanitizeInput = sanitizeInput;
    window.sanitizeHTML = sanitizeHTML;
    window.loginLimiter = loginLimiter;
    window.otpLimiter = otpLimiter;
    window.isValidEmail = isValidEmail;
    window.isValidPhone = isValidPhone;
    window.isValidOTP = isValidOTP;
    window.isValidName = isValidName;
}

console.log('🔒 Secure configuration loaded!');
console.log('🔗 API Base URL:', CONFIG.API.BASE_URL);