// =====================================================
// KHAANA EXPRESS - UTILITIES
// =====================================================
// All helper functions for integrations
// =====================================================

// Load config (make sure config.js is loaded first)
const AppConfig = typeof CONFIG !== 'undefined' ? CONFIG : {};

// =====================================================
// WHATSAPP INTEGRATION
// =====================================================

const WhatsAppService = {
    // Send WhatsApp message
    async sendMessage(phone, message, orderData = null) {
        if (AppConfig.DEV && AppConfig.DEV.MOCK_NOTIFICATIONS) {
            console.log('📱 WhatsApp Message (Mock):', { phone, message, orderData });
            return { success: true, mock: true };
        }

        try {
            // Using AISensy API (easiest to integrate)
            if (AppConfig.WHATSAPP && AppConfig.WHATSAPP.AISENSY_API_KEY) {
                return await this.sendViaAISensy(phone, message, orderData);
            }
            
            // Using WATI API
            if (AppConfig.WHATSAPP && AppConfig.WHATSAPP.WATI_API_KEY) {
                return await this.sendViaWATI(phone, message, orderData);
            }
            
            // Using official WhatsApp Business API
            if (AppConfig.WHATSAPP && AppConfig.WHATSAPP.ACCESS_TOKEN) {
                return await this.sendViaOfficial(phone, message, orderData);
            }
            
            throw new Error('No WhatsApp service configured');
        } catch (error) {
            console.error('WhatsApp Error:', error);
            return { success: false, error: error.message };
        }
    },

    // AISensy Integration
    async sendViaAISensy(phone, message, orderData) {
        const url = 'https://backend.aisensy.com/campaign/t1/api/v2';
        
        const payload = {
            apiKey: AppConfig.WHATSAPP.AISENSY_API_KEY,
            campaignName: AppConfig.WHATSAPP.AISENSY_CAMPAIGN_NAME,
            destination: phone.replace('+', ''),
            userName: orderData?.customer_name || 'Customer',
            templateParams: [
                orderData?.order_number || '',
                orderData?.total_amount || '',
                orderData?.items?.length || ''
            ]
        };

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });

        return await response.json();
    },

    // WATI Integration
    async sendViaWATI(phone, message, orderData) {
        const url = `${AppConfig.WHATSAPP.WATI_API_URL}/sendTemplateMessage`;
        
        const payload = {
            template_name: 'order_notification',
            broadcast_name: 'Order Updates',
            parameters: [
                {
                    name: 'order_number',
                    value: orderData?.order_number || ''
                },
                {
                    name: 'amount',
                    value: orderData?.total_amount || ''
                }
            ]
        };

        const response = await fetch(`${url}?whatsappNumber=${phone}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${AppConfig.WHATSAPP.WATI_API_KEY}`
            },
            body: JSON.stringify(payload)
        });

        return await response.json();
    },

    // Official WhatsApp Business API
    async sendViaOfficial(phone, message, orderData) {
        const url = `https://graph.facebook.com/v17.0/${AppConfig.WHATSAPP.PHONE_NUMBER_ID}/messages`;
        
        const payload = {
            messaging_product: 'whatsapp',
            to: phone.replace('+', ''),
            type: 'template',
            template: {
                name: 'order_notification',
                language: {
                    code: 'en'
                },
                components: [
                    {
                        type: 'body',
                        parameters: [
                            {
                                type: 'text',
                                text: orderData?.order_number || ''
                            },
                            {
                                type: 'text',
                                text: orderData?.total_amount || ''
                            }
                        ]
                    }
                ]
            }
        };

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${AppConfig.WHATSAPP.ACCESS_TOKEN}`
            },
            body: JSON.stringify(payload)
        });

        return await response.json();
    },

    // Quick messages
    async sendOrderConfirmation(phone, orderData) {
        const message = `✅ Order Confirmed!\n\nOrder #${orderData.order_number}\nTotal: ₹${orderData.total_amount}\nEstimated Time: 30-40 mins\n\nTrack: ${AppConfig.APP.DOMAIN}/track-order.html?order=${orderData.order_number}`;
        return await this.sendMessage(phone, message, orderData);
    },

    async sendOrderPreparing(phone, orderData) {
        const message = `🍳 Your order is being prepared!\n\nOrder #${orderData.order_number}\nWill be ready soon.`;
        return await this.sendMessage(phone, message, orderData);
    },

    async sendOutForDelivery(phone, orderData) {
        const message = `🛵 Out for Delivery!\n\nOrder #${orderData.order_number}\nDelivery Partner: ${orderData.delivery_boy_name}\nPhone: ${orderData.delivery_boy_phone}\n\nYour food will arrive in 15-20 mins!`;
        return await this.sendMessage(phone, message, orderData);
    },

    async sendOrderDelivered(phone, orderData) {
        const message = `🎉 Order Delivered!\n\nOrder #${orderData.order_number}\nTotal: ₹${orderData.total_amount}\n\nThank you for ordering!\n\nRate your experience: ${AppConfig.APP.DOMAIN}/index.html?rate=${orderData.order_number}`;
        return await this.sendMessage(phone, message, orderData);
    },

    async sendOTP(phone, otp) {
        const message = `Your Khaana Express OTP: ${otp}\n\nValid for 5 minutes. Don't share with anyone.`;
        return await this.sendMessage(phone, message);
    }
};

// =====================================================
// PAYMENT GATEWAY (RAZORPAY)
// =====================================================

const PaymentService = {
    // Initialize Razorpay
    async createOrder(amount, orderData) {
        if (AppConfig.DEV && AppConfig.DEV.MOCK_PAYMENTS) {
            console.log('💰 Payment Order Created (Mock):', { amount, orderData });
            return {
                id: 'order_mock_' + Date.now(),
                amount: amount * 100,
                currency: 'INR',
                receipt: orderData.order_number
            };
        }

        try {
            // In production, this should be done from backend for security
            // For now, using client-side integration
            
            const options = {
                key: AppConfig.RAZORPAY.KEY_ID || AppConfig.RAZORPAY.TEST_KEY_ID,
                amount: amount * 100, // Convert to paise
                currency: AppConfig.RAZORPAY.CURRENCY,
                name: AppConfig.RAZORPAY.NAME,
                description: AppConfig.RAZORPAY.DESCRIPTION,
                image: AppConfig.RAZORPAY.IMAGE,
                order_id: orderData.order_number,
                handler: function(response) {
                    return PaymentService.handlePaymentSuccess(response, orderData);
                },
                prefill: {
                    name: orderData.user_name,
                    email: orderData.user_email,
                    contact: orderData.user_mobile
                },
                notes: {
                    order_number: orderData.order_number,
                    customer_id: orderData.user_id
                },
                theme: {
                    color: '#ff6b6b'
                },
                modal: {
                    ondismiss: function() {
                        PaymentService.handlePaymentCancelled(orderData);
                    }
                }
            };

            return options;
        } catch (error) {
            console.error('Payment Error:', error);
            throw error;
        }
    },

    // Open Razorpay payment window
    async openPaymentWindow(orderData) {
        const options = await this.createOrder(orderData.total_amount, orderData);
        
        if (typeof Razorpay !== 'undefined') {
            const razorpay = new Razorpay(options);
            razorpay.open();
        } else {
            console.error('Razorpay SDK not loaded');
            alert('Payment gateway not available. Please try again.');
        }
    },

    // Handle successful payment
    async handlePaymentSuccess(response, orderData) {
        console.log('✅ Payment Successful:', response);
        
        // Update order with payment details
        orderData.payment_id = response.razorpay_payment_id;
        orderData.payment_status = 'paid';
        orderData.payment_method = 'online';
        
        // Save to database
        await DatabaseService.updateOrder(orderData.order_number, orderData);
        
        // Send WhatsApp confirmation
        await WhatsAppService.sendOrderConfirmation(orderData.user_mobile, orderData);
        
        return { success: true, payment_id: response.razorpay_payment_id };
    },

    // Handle cancelled payment
    handlePaymentCancelled(orderData) {
        console.log('❌ Payment Cancelled');
        alert('Payment cancelled. You can pay cash on delivery.');
    },

    // Verify payment (should be done on backend)
    async verifyPayment(paymentId, orderId, signature) {
        if (AppConfig.DEV && AppConfig.DEV.MOCK_PAYMENTS) {
            return { verified: true, mock: true };
        }

        // In production, verify on backend using razorpay_signature
        // const generated_signature = hmac_sha256(order_id + "|" + payment_id, secret);
        // return generated_signature === razorpay_signature;
        
        return { verified: true };
    }
};

// =====================================================
// AUTHENTICATION SERVICE
// =====================================================

const AuthService = {
    // Generate OTP
    generateOTP(length = 6) {
        if (AppConfig.DEV && AppConfig.DEV.MOCK_OTP) {
            return AppConfig.DEV.MOCK_OTP;
        }
        
        const digits = '0123456789';
        let otp = '';
        for (let i = 0; i < length; i++) {
            otp += digits[Math.floor(Math.random() * 10)];
        }
        return otp;
    },

    // Send OTP via Email/SMS/WhatsApp
    async sendOTP(identifier, method = 'whatsapp') {
        const otp = this.generateOTP();
        const expiresAt = Date.now() + (AppConfig.SECURITY.OTP_EXPIRES_IN * 1000);
        
        // Store OTP
        const otpData = {
            otp: otp,
            identifier: identifier,
            expiresAt: expiresAt,
            attempts: 0,
            createdAt: Date.now()
        };
        
        localStorage.setItem(`otp_${identifier}`, JSON.stringify(otpData));
        
        // Send via preferred method
        if (method === 'whatsapp') {
            await WhatsAppService.sendOTP(identifier, otp);
        } else if (method === 'sms') {
            await SMSService.sendOTP(identifier, otp);
        } else if (method === 'email') {
            await EmailService.sendOTP(identifier, otp);
        }
        
        return { success: true, expiresAt };
    },

    // Verify OTP
    verifyOTP(identifier, inputOTP) {
        const stored = localStorage.getItem(`otp_${identifier}`);
        if (!stored) {
            return { success: false, error: 'OTP not found or expired' };
        }
        
        const otpData = JSON.parse(stored);
        
        // Check expiry
        if (Date.now() > otpData.expiresAt) {
            localStorage.removeItem(`otp_${identifier}`);
            return { success: false, error: 'OTP expired' };
        }
        
        // Check attempts
        if (otpData.attempts >= AppConfig.SECURITY.OTP_MAX_ATTEMPTS) {
            localStorage.removeItem(`otp_${identifier}`);
            return { success: false, error: 'Maximum attempts exceeded' };
        }
        
        // Verify OTP
        if (otpData.otp === inputOTP) {
            localStorage.removeItem(`otp_${identifier}`);
            return { success: true };
        } else {
            otpData.attempts++;
            localStorage.setItem(`otp_${identifier}`, JSON.stringify(otpData));
            return { 
                success: false, 
                error: 'Invalid OTP', 
                attemptsLeft: AppConfig.SECURITY.OTP_MAX_ATTEMPTS - otpData.attempts 
            };
        }
    },

    // Hash password (basic - use bcrypt in production)
    hashPassword(password) {
        // Simple hash for demo - use bcrypt in production
        return btoa(password + AppConfig.SECURITY.JWT_SECRET);
    },

    // Verify password
    verifyPassword(password, hash) {
        return this.hashPassword(password) === hash;
    },

    // Generate password reset token
    generateResetToken(email) {
        const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
        const expiresAt = Date.now() + (3600 * 1000); // 1 hour
        
        localStorage.setItem(`reset_${email}`, JSON.stringify({
            token,
            expiresAt
        }));
        
        return token;
    },

    // Verify reset token
    verifyResetToken(email, token) {
        const stored = localStorage.getItem(`reset_${email}`);
        if (!stored) return false;
        
        const data = JSON.parse(stored);
        if (Date.now() > data.expiresAt) {
            localStorage.removeItem(`reset_${email}`);
            return false;
        }
        
        return data.token === token;
    }
};

// =====================================================
// DATABASE SERVICE (SUPABASE)
// =====================================================

const DatabaseService = {
    supabase: null,

    // Initialize Supabase
    init() {
        if (typeof window.supabase !== 'undefined' && AppConfig.SUPABASE) {
            this.supabase = window.supabase.createClient(
                AppConfig.SUPABASE.URL,
                AppConfig.SUPABASE.ANON_KEY
            );
            console.log('✅ Database connected');
            return true;
        }
        console.warn('⚠️ Supabase not available');
        return false;
    },

    // Save to both Supabase and localStorage
    async saveOrder(orderData) {
        // Save to localStorage (immediate)
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        orders.push(orderData);
        localStorage.setItem('orders', JSON.stringify(orders));
        
        // Save to Supabase (sync)
        if (this.supabase) {
            try {
                const { data, error } = await this.supabase
                    .from('orders')
                    .insert([orderData]);
                
                if (error) throw error;
                console.log('✅ Order synced to database');
            } catch (error) {
                console.error('Database sync error:', error);
            }
        }
        
        return orderData;
    },

    // Update order
    async updateOrder(orderNumber, updates) {
        // Update localStorage
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const index = orders.findIndex(o => o.order_number === orderNumber);
        if (index !== -1) {
            orders[index] = { ...orders[index], ...updates };
            localStorage.setItem('orders', JSON.stringify(orders));
        }
        
        // Update Supabase
        if (this.supabase) {
            try {
                const { data, error } = await this.supabase
                    .from('orders')
                    .update(updates)
                    .eq('order_number', orderNumber);
                
                if (error) throw error;
            } catch (error) {
                console.error('Database update error:', error);
            }
        }
    },

    // Get all orders
    async getAllOrders() {
        // Try Supabase first
        if (this.supabase) {
            try {
                const { data, error } = await this.supabase
                    .from('orders')
                    .select('*')
                    .order('created_at', { ascending: false });
                
                if (!error && data) {
                    // Sync to localStorage
                    localStorage.setItem('orders', JSON.stringify(data));
                    return data;
                }
            } catch (error) {
                console.error('Database fetch error:', error);
            }
        }
        
        // Fallback to localStorage
        return JSON.parse(localStorage.getItem('orders') || '[]');
    },

    // Sync localStorage to Supabase
    async syncToDatabase() {
        if (!this.supabase) return;
        
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const ratings = JSON.parse(localStorage.getItem('ratings') || '[]');
        
        try {
            // Sync orders
            if (orders.length > 0) {
                await this.supabase.from('orders').upsert(orders);
            }
            
            // Sync ratings
            if (ratings.length > 0) {
                await this.supabase.from('ratings').upsert(ratings);
            }
            
            console.log('✅ Data synced to database');
        } catch (error) {
            console.error('Sync error:', error);
        }
    }
};

// =====================================================
// SMS SERVICE (Optional)
// =====================================================

const SMSService = {
    async sendOTP(phone, otp) {
        if (AppConfig.DEV && AppConfig.DEV.MOCK_NOTIFICATIONS) {
            console.log('📱 SMS (Mock):', { phone, otp });
            return { success: true, mock: true };
        }

        // Using MSG91
        if (AppConfig.SMS && AppConfig.SMS.MSG91_AUTH_KEY) {
            const url = `https://api.msg91.com/api/v5/otp`;
            const payload = {
                template_id: AppConfig.SMS.MSG91_TEMPLATE_ID,
                mobile: phone.replace('+91', ''),
                authkey: AppConfig.SMS.MSG91_AUTH_KEY,
                otp: otp
            };

            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            return await response.json();
        }

        return { success: false, error: 'SMS service not configured' };
    }
};

// =====================================================
// EMAIL SERVICE
// =====================================================

const EmailService = {
    async sendOTP(email, otp) {
        if (AppConfig.DEV && AppConfig.DEV.MOCK_NOTIFICATIONS) {
            console.log('📧 Email (Mock):', { email, otp });
            return { success: true, mock: true };
        }

        // Using SendGrid
        if (AppConfig.EMAIL && AppConfig.EMAIL.SENDGRID_API_KEY) {
            const url = 'https://api.sendgrid.com/v3/mail/send';
            const payload = {
                personalizations: [{
                    to: [{ email: email }],
                    dynamic_template_data: {
                        otp: otp
                    }
                }],
                from: {
                    email: AppConfig.EMAIL.FROM_EMAIL,
                    name: AppConfig.EMAIL.FROM_NAME
                },
                template_id: AppConfig.EMAIL.TEMPLATES.OTP
            };

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${AppConfig.EMAIL.SENDGRID_API_KEY}`
                },
                body: JSON.stringify(payload)
            });

            return { success: response.ok };
        }

        return { success: false, error: 'Email service not configured' };
    }
};

// =====================================================
// PWA SERVICE
// =====================================================

const PWAService = {
    // Register service worker
    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/service-worker.js');
                console.log('✅ Service Worker registered:', registration);
                return registration;
            } catch (error) {
                console.error('Service Worker registration failed:', error);
            }
        }
    },

    // Request notification permission
    async requestNotificationPermission() {
        if ('Notification' in window) {
            const permission = await Notification.requestPermission();
            console.log('Notification permission:', permission);
            return permission === 'granted';
        }
        return false;
    },

    // Show notification
    async showNotification(title, options) {
        if ('serviceWorker' in navigator && 'Notification' in window) {
            const registration = await navigator.serviceWorker.ready;
            await registration.showNotification(title, options);
        }
    },

    // Check if app is installed
    isInstalled() {
        return window.matchMedia('(display-mode: standalone)').matches ||
               window.navigator.standalone === true;
    }
};

// =====================================================
// DELIVERY ZONE SERVICE
// =====================================================

const DeliveryZoneService = {
    // Calculate distance between two coordinates (Haversine formula)
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in kilometers
        const dLat = this.toRad(lat2 - lat1);
        const dLon = this.toRad(lon2 - lon1);
        
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c;
        
        return distance; // Returns distance in KM
    },

    toRad(value) {
        return value * Math.PI / 180;
    },

    // Get delivery zone based on distance
    getZoneByDistance(distance) {
        if (!AppConfig.APP || !AppConfig.APP.DELIVERY_ZONES) {
            return {
                id: 1,
                name: 'Default Zone',
                delivery_charge: 20,
                delivery_time: '30-40 mins',
                distance: distance
            };
        }

        const zones = AppConfig.APP.DELIVERY_ZONES;
        
        for (let zone of zones) {
            if (zone.active && distance >= zone.min_distance && distance < zone.max_distance) {
                return {
                    ...zone,
                    distance: distance.toFixed(2)
                };
            }
        }

        // If distance exceeds all zones
        return {
            id: 0,
            name: 'Out of Delivery Area',
            delivery_charge: 0,
            delivery_time: 'Not Available',
            distance: distance.toFixed(2),
            available: false,
            message: `Sorry, we don't deliver beyond ${AppConfig.APP.MAX_DELIVERY_DISTANCE}km`
        };
    },

    // Get zone by customer location
    getZoneByLocation(customerLat, customerLng) {
        // Default restaurant location (Pindwara center - update this)
        const restaurantLat = 25.0333; // Update with actual coordinates
        const restaurantLng = 73.0500; // Update with actual coordinates

        const distance = this.calculateDistance(
            restaurantLat, 
            restaurantLng, 
            customerLat, 
            customerLng
        );

        return this.getZoneByDistance(distance);
    },

    // Get all active zones
    getAllZones() {
        if (!AppConfig.APP || !AppConfig.APP.DELIVERY_ZONES) {
            return [];
        }
        return AppConfig.APP.DELIVERY_ZONES.filter(zone => zone.active);
    },

    // Check if delivery is available
    isDeliveryAvailable(distance) {
        return distance <= AppConfig.APP.MAX_DELIVERY_DISTANCE;
    },

    // Calculate delivery charge based on location
    calculateDeliveryCharge(customerLocation) {
        if (!customerLocation || !customerLocation.lat || !customerLocation.lng) {
            return AppConfig.APP.DELIVERY_CHARGES; // Default charge
        }

        const zone = this.getZoneByLocation(customerLocation.lat, customerLocation.lng);
        
        if (!zone.available) {
            return null; // Delivery not available
        }

        return zone.delivery_charge;
    },

    // Get delivery time estimate
    getDeliveryTime(customerLocation) {
        if (!customerLocation || !customerLocation.lat || !customerLocation.lng) {
            return '30-40 mins'; // Default time
        }

        const zone = this.getZoneByLocation(customerLocation.lat, customerLocation.lng);
        return zone.delivery_time;
    },

    // Format zone info for display
    formatZoneInfo(zone) {
        if (!zone.available) {
            return {
                available: false,
                message: zone.message,
                distance: zone.distance + ' km'
            };
        }

        return {
            available: true,
            zone_name: zone.name,
            distance: zone.distance + ' km',
            delivery_charge: '₹' + zone.delivery_charge,
            delivery_time: zone.delivery_time,
            areas: zone.areas ? zone.areas.join(', ') : ''
        };
    }
};

// =====================================================
// VOICE ORDERING SERVICE
// =====================================================

const VoiceOrderService = {
    recognition: null,
    isListening: false,

    // Initialize voice recognition
    init() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            console.warn('Voice recognition not supported in this browser');
            return false;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.lang = 'hi-IN'; // Hindi language
        this.recognition.maxAlternatives = 1;

        console.log('✅ Voice recognition initialized');
        return true;
    },

    // Start listening
    startListening(callback) {
        if (!this.recognition) {
            if (!this.init()) {
                alert('Voice recognition not supported in your browser');
                return;
            }
        }

        this.isListening = true;

        this.recognition.onstart = () => {
            console.log('🎤 Listening...');
            if (callback.onStart) callback.onStart();
        };

        this.recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            const confidence = event.results[0][0].confidence;
            
            console.log('Voice Input:', transcript, 'Confidence:', confidence);
            
            if (callback.onResult) {
                callback.onResult(transcript, confidence);
            }
        };

        this.recognition.onerror = (event) => {
            console.error('Voice Error:', event.error);
            this.isListening = false;
            
            if (callback.onError) {
                callback.onError(event.error);
            }
        };

        this.recognition.onend = () => {
            console.log('🎤 Stopped listening');
            this.isListening = false;
            
            if (callback.onEnd) {
                callback.onEnd();
            }
        };

        try {
            this.recognition.start();
        } catch (error) {
            console.error('Failed to start voice recognition:', error);
            this.isListening = false;
        }
    },

    // Stop listening
    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
            this.isListening = false;
        }
    },

    // Parse voice command for food items
    parseVoiceOrder(transcript) {
        transcript = transcript.toLowerCase();
        
        // Common food item patterns
        const patterns = {
            burger: /burger|बर्गर/gi,
            pizza: /pizza|पिज़्ज़ा/gi,
            biryani: /biryani|बिरयानी/gi,
            dosa: /dosa|डोसा/gi,
            samosa: /samosa|समोसा/gi,
            coffee: /coffee|कॉफ़ी/gi,
            tea: /tea|चाय/gi,
            paratha: /paratha|पराठा/gi,
            thali: /thali|थाली/gi
        };

        // Quantity patterns
        const quantityMatch = transcript.match(/(\d+|one|two|three|four|five|ek|do|teen|char|panch)/i);
        let quantity = 1;
        
        if (quantityMatch) {
            const qtyText = quantityMatch[1].toLowerCase();
            const qtyMap = {
                'one': 1, 'ek': 1,
                'two': 2, 'do': 2,
                'three': 3, 'teen': 3,
                'four': 4, 'char': 4,
                'five': 5, 'panch': 5
            };
            quantity = qtyMap[qtyText] || parseInt(qtyText) || 1;
        }

        // Find matching items
        const matches = [];
        for (const [item, pattern] of Object.entries(patterns)) {
            if (pattern.test(transcript)) {
                matches.push({
                    item: item,
                    quantity: quantity,
                    transcript: transcript
                });
            }
        }

        return matches;
    },

    // Search food items by voice
    searchFoodByVoice(transcript, foodItems) {
        const lowerTranscript = transcript.toLowerCase();
        
        // Search in food items
        const results = foodItems.filter(food => {
            const nameMatch = food.name.toLowerCase().includes(lowerTranscript);
            const categoryMatch = food.category && food.category.toLowerCase().includes(lowerTranscript);
            return nameMatch || categoryMatch;
        });

        return results;
    },

    // Text to speech (optional - for feedback)
    speak(text, lang = 'hi-IN') {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = lang;
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            window.speechSynthesis.speak(utterance);
        }
    },

    // Get supported languages
    getSupportedLanguages() {
        return [
            { code: 'hi-IN', name: 'Hindi' },
            { code: 'en-IN', name: 'English (India)' },
            { code: 'en-US', name: 'English (US)' }
        ];
    },

    // Change language
    setLanguage(langCode) {
        if (this.recognition) {
            this.recognition.lang = langCode;
        }
    }
};

// =====================================================
// INITIALIZE ON LOAD
// =====================================================

window.addEventListener('load', () => {
    // Initialize database
    DatabaseService.init();
    
    // Register service worker
    PWAService.registerServiceWorker();
    
    // Validate config
    if (!validateConfig()) {
        console.warn('⚠️ Please complete configuration in config.js');
    }
});

// Export services
if (typeof window !== 'undefined') {
    window.WhatsAppService = WhatsAppService;
    window.PaymentService = PaymentService;
    window.AuthService = AuthService;
    window.DatabaseService = DatabaseService;
    window.SMSService = SMSService;
    window.EmailService = EmailService;
    window.PWAService = PWAService;
    window.DeliveryZoneService = DeliveryZoneService;
    window.VoiceOrderService = VoiceOrderService;
}

console.log('✅ Utilities loaded successfully!');