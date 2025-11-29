// =====================================================
// KHAANA EXPRESS - CONFIGURATION FILE
// =====================================================
// Replace these values with your actual credentials
// Keep this file secure and never commit to public repos
// =====================================================

const CONFIG = {
    // ========== SUPABASE DATABASE ==========
    SUPABASE: {
        URL: 'https://dxqjvjfbgrdbsinyeues.supabase.co',
        ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4cWp2amZiZ3JkYnNpbnlldWVzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2MjQxMDQsImV4cCI6MjA3OTIwMDEwNH0.knAJljYTiy6mA64zv1cmxGvkcYHP-uIUbyYEXQeryog',
        // After setup, add your service_role key here for admin operations
        SERVICE_ROLE_KEY: '', // Keep this secret!
    },

    // ========== RAZORPAY PAYMENT GATEWAY ==========
    RAZORPAY: {
        // Get from: https://dashboard.razorpay.com/app/keys
        KEY_ID: '', // Live: rzp_live_... or Test: rzp_test_...
        KEY_SECRET: '', // Keep this secret!
        
        // Test Mode Credentials (for development)
        TEST_KEY_ID: 'rzp_test_1234567890',
        TEST_KEY_SECRET: 'test_secret_1234567890',
        
        // Settings
        CURRENCY: 'INR',
        NAME: 'Khaana Express',
        DESCRIPTION: 'Food Delivery Service',
        IMAGE: 'https://your-logo-url.com/logo.png', // Your logo URL
        
        // For testing, use these amounts (in paise: 100 = ₹1)
        MIN_AMOUNT: 100, // ₹1 minimum
        MAX_AMOUNT: 1000000, // ₹10,000 maximum
    },

    // ========== WHATSAPP BUSINESS API ==========
    WHATSAPP: {
        // Option 1: WhatsApp Business API (Meta/Facebook)
        // Get from: https://business.whatsapp.com/
        BUSINESS_PHONE: '+919876543210', // Your WhatsApp Business number
        ACCESS_TOKEN: '', // Get from Meta Business
        PHONE_NUMBER_ID: '', // Get from Meta Business
        WABA_ID: '', // WhatsApp Business Account ID
        
        // Option 2: Third-party services (easier to start)
        // AISENSY (Popular in India)
        AISENSY_API_KEY: '', // Get from: https://www.aisensy.com/
        AISENSY_CAMPAIGN_NAME: 'khaana_express',
        AISENSY_PARTNER_ID: '',
        
        // WATI (Another option)
        WATI_API_KEY: '', // Get from: https://www.wati.io/
        WATI_API_URL: 'https://live-server-XXXX.wati.io/api/v1',
        
        // Message Templates (pre-approved)
        TEMPLATES: {
            ORDER_CONFIRMATION: 'order_confirmation',
            ORDER_PREPARING: 'order_preparing',
            OUT_FOR_DELIVERY: 'out_for_delivery',
            ORDER_DELIVERED: 'order_delivered',
            OTP_MESSAGE: 'otp_message'
        }
    },

    // ========== SMS GATEWAY ==========
    SMS: {
        // Option 1: MSG91 (Popular in India)
        MSG91_AUTH_KEY: '', // Get from: https://msg91.com/
        MSG91_SENDER_ID: 'KHAANA', // 6 characters max
        MSG91_ROUTE: '4', // 4 = Transactional
        MSG91_TEMPLATE_ID: '', // Register your template
        
        // Option 2: Twilio
        TWILIO_ACCOUNT_SID: '',
        TWILIO_AUTH_TOKEN: '',
        TWILIO_PHONE_NUMBER: '',
        
        // Option 3: Fast2SMS
        FAST2SMS_API_KEY: '',
        FAST2SMS_SENDER_ID: 'KHAANA',
    },

    // ========== EMAIL SERVICE ==========
    EMAIL: {
        // Option 1: SendGrid (Recommended)
        SENDGRID_API_KEY: '', // Get from: https://sendgrid.com/
        FROM_EMAIL: 'noreply@khaanaexpress.com',
        FROM_NAME: 'Khaana Express',
        
        // Option 2: Mailgun
        MAILGUN_API_KEY: '',
        MAILGUN_DOMAIN: '',
        
        // Option 3: Amazon SES
        AWS_ACCESS_KEY: '',
        AWS_SECRET_KEY: '',
        AWS_REGION: 'ap-south-1',
        
        // Templates
        TEMPLATES: {
            ORDER_CONFIRMATION: 'd-xxxxx', // SendGrid template ID
            OTP: 'd-xxxxx',
            ORDER_UPDATE: 'd-xxxxx'
        }
    },

    // ========== GOOGLE MAPS ==========
    GOOGLE_MAPS: {
        API_KEY: '', // Get from: https://console.cloud.google.com/
        // Enable: Maps JavaScript API, Geocoding API, Places API
    },

    // ========== PUSH NOTIFICATIONS ==========
    PUSH: {
        // Firebase Cloud Messaging
        FIREBASE_API_KEY: '',
        FIREBASE_AUTH_DOMAIN: '',
        FIREBASE_PROJECT_ID: '',
        FIREBASE_STORAGE_BUCKET: '',
        FIREBASE_MESSAGING_SENDER_ID: '',
        FIREBASE_APP_ID: '',
        FIREBASE_VAPID_KEY: '', // For web push
    },

    // ========== ANALYTICS ==========
    ANALYTICS: {
        GOOGLE_ANALYTICS_ID: '', // GA4: G-XXXXXXXXXX
        FACEBOOK_PIXEL_ID: '',
    },

    // ========== APPLICATION SETTINGS ==========
    APP: {
        NAME: 'Khaana Express',
        VERSION: '2.0.0',
        DOMAIN: 'https://khaanaexpress.com', // Your domain
        SUPPORT_EMAIL: 'support@khaanaexpress.com',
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
                areas: ['Main Market', 'Station Road', 'Civil Lines'],
                min_distance: 0,
                max_distance: 3, // in KM
                delivery_charge: 20,
                delivery_time: '20-30 mins',
                active: true
            },
            {
                id: 2,
                name: 'Zone 2 - Nearby Areas',
                areas: ['Jhadoli', 'Near Bus Stand', 'Hospital Area'],
                min_distance: 3,
                max_distance: 5,
                delivery_charge: 40,
                delivery_time: '30-45 mins',
                active: true
            },
            {
                id: 3,
                name: 'Zone 3 - Outskirts',
                areas: ['Far Areas', 'Villages'],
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
            ONLINE_PAYMENT: true,
            COD: true,
            RATINGS: true,
            COUPONS: true,
            LOYALTY: true,
            REFERRAL: true,
        }
    },

    // ========== SECURITY ==========
    SECURITY: {
        // JWT Secret (generate random string)
        JWT_SECRET: 'your-super-secret-jwt-key-change-this',
        JWT_EXPIRES_IN: '7d',
        
        // OTP Settings
        OTP_LENGTH: 6,
        OTP_EXPIRES_IN: 300, // 5 minutes in seconds
        OTP_MAX_ATTEMPTS: 3,
        
        // Rate Limiting
        MAX_LOGIN_ATTEMPTS: 5,
        LOCKOUT_DURATION: 900, // 15 minutes in seconds
        
        // Password Requirements
        MIN_PASSWORD_LENGTH: 8,
        REQUIRE_UPPERCASE: true,
        REQUIRE_NUMBER: true,
        REQUIRE_SPECIAL_CHAR: false,
    },

    // ========== STORAGE ==========
    STORAGE: {
        // Cloud Storage (for images, documents)
        USE_CLOUD: false, // Set true when ready
        
        // Supabase Storage
        SUPABASE_BUCKET: 'order-photos',
        
        // Or use Cloudinary
        CLOUDINARY_CLOUD_NAME: '',
        CLOUDINARY_API_KEY: '',
        CLOUDINARY_API_SECRET: '',
        
        // Local Storage Limits
        MAX_PHOTO_SIZE: 5 * 1024 * 1024, // 5MB
        MAX_PHOTOS_PER_ORDER: 3,
    },

    // ========== DEVELOPMENT ==========
    DEV: {
        DEBUG_MODE: true, // Set false in production
        MOCK_PAYMENTS: true, // Use fake payment success
        MOCK_NOTIFICATIONS: true, // Console log instead of send
        MOCK_OTP: '123456', // Fixed OTP for testing
        ENABLE_LOGS: true,
    }
};

// =====================================================
// HELPER FUNCTIONS
// =====================================================

// Check if all required configs are set
function validateConfig() {
    const required = {
        'Supabase URL': CONFIG.SUPABASE.URL,
        'Supabase Key': CONFIG.SUPABASE.ANON_KEY,
    };

    const missing = [];
    for (const [key, value] of Object.entries(required)) {
        if (!value || value === '') {
            missing.push(key);
        }
    }

    if (missing.length > 0) {
        console.warn('⚠️ Missing configuration:', missing.join(', '));
        return false;
    }

    return true;
}

// Get environment (production/development)
function getEnvironment() {
    return window.location.hostname === 'localhost' || 
           window.location.hostname === '127.0.0.1' 
           ? 'development' 
           : 'production';
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}

// =====================================================
// SETUP INSTRUCTIONS
// =====================================================
/*

📋 SETUP CHECKLIST:

1. SUPABASE (Database) - FREE ✅
   - Already setup
   - Tables created
   - Just verify connection

2. RAZORPAY (Payments) - 2% per transaction
   Step 1: Go to https://razorpay.com/
   Step 2: Sign up (Free account)
   Step 3: Get API Keys (Dashboard > Settings > API Keys)
   Step 4: Add KEY_ID and KEY_SECRET above
   Step 5: Test with test keys first!
   
   Test Card: 4111 1111 1111 1111
   CVV: Any 3 digits
   Expiry: Any future date

3. WHATSAPP (Notifications) - ₹0.50-1/message
   
   OPTION A - Easy (Recommended for start):
   Step 1: Go to https://www.aisensy.com/
   Step 2: Sign up (₹500-1000/month plan)
   Step 3: Get API key
   Step 4: Create message templates
   Step 5: Add API key above
   
   OPTION B - Official (For scaling):
   Step 1: Go to https://business.whatsapp.com/
   Step 2: Create business account
   Step 3: Apply for API access
   Step 4: Wait for approval (1-2 weeks)
   Step 5: Get credentials

4. EMAIL (SendGrid) - FREE for 100/day
   Step 1: Go to https://sendgrid.com/
   Step 2: Sign up (Free tier)
   Step 3: Verify your domain (or use theirs)
   Step 4: Create API key
   Step 5: Add API key above

5. SMS (Optional - if needed)
   Step 1: Go to https://msg91.com/
   Step 2: Sign up (Pay as you go)
   Step 3: Get API key
   Step 4: Register sender ID
   Step 5: Create templates

6. GOOGLE MAPS (Optional - for better location)
   Step 1: Go to https://console.cloud.google.com/
   Step 2: Create project
   Step 3: Enable Maps APIs
   Step 4: Create API key
   Step 5: Restrict API key (HTTP referrers)

7. PWA SETUP (Free)
   Step 1: Upload files to server
   Step 2: Ensure HTTPS (required for PWA)
   Step 3: Test installation
   Step 4: Submit to app stores (optional)

TOTAL MONTHLY COST (Estimated):
- Supabase: ₹0 (Free tier)
- Razorpay: 2% per transaction
- WhatsApp: ₹500-1000/month (AISensy)
- Email: ₹0 (Free tier)
- SMS: ₹0.10-0.25 per SMS
- Hosting: ₹500-2000/month
- Domain: ₹100/month (₹1000/year)

TOTAL: ₹1000-3500/month to start

*/