// PWA and Service Worker Manager
class PWAManager {
    constructor() {
        this.deferredPrompt = null;
        this.swRegistration = null;
        this.init();
    }

    async init() {
        this.registerServiceWorker();
        this.setupInstallPrompt();
        this.checkIfStandalone();
        this.handleAppUpdate();
        this.setupEveningAdhkar();
        this.setupSalavatReminder();
    }

    // تسجيل Service Worker
    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                this.swRegistration = await navigator.serviceWorker.register('/sw.js', {
                    scope: '/'
                });
                console.log('[PWA] Service Worker registered successfully');

                // الاستماع للتحديثات
                this.swRegistration.addEventListener('updatefound', () => {
                    const newWorker = this.swRegistration.installing;
                    if (newWorker) {
                        newWorker.addEventListener('statechange', () => {
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                this.showUpdateNotification();
                            }
                        });
                    }
                });

            } catch (error) {
                console.error('[PWA] Service Worker registration failed:', error);
            }
        }
    }

    // إعداد تثبيت التطبيق
    setupInstallPrompt() {
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;
            this.showInstallButton();
        });

        // إعداد زر التثبيت
        const installButton = document.getElementById('install-button');
        if (installButton) {
            installButton.addEventListener('click', () => {
                this.installApp();
            });
        }

        // إخفاء زر التثبيت بعد التثبيت
        window.addEventListener('appinstalled', () => {
            this.hideInstallButton();
            this.deferredPrompt = null;
        });
    }

    // عرض زر التثبيت
    showInstallButton() {
        const installButton = document.getElementById('install-button');
        if (installButton && !this.isStandalone()) {
            installButton.style.display = 'block';
        }
    }

    // إخفاء زر التثبيت
    hideInstallButton() {
        const installButton = document.getElementById('install-button');
        if (installButton) {
            installButton.style.display = 'none';
        }
    }

    // تثبيت التطبيق
    async installApp() {
        if (!this.deferredPrompt) return;

        this.deferredPrompt.prompt();
        const { outcome } = await this.deferredPrompt.userChoice;

        console.log(`[PWA] User response to install prompt: ${outcome}`);

        this.hideInstallButton();
        this.deferredPrompt = null;
    }

    // فحص إذا كان التطبيق في وضع standalone
    isStandalone() {
        return window.matchMedia('(display-mode: standalone)').matches ||
               window.navigator.standalone ||
               document.referrer.includes('android-app://');
    }

    // إخفاء زر التثبيت إذا كان التطبيق مثبت بالفعل
    checkIfStandalone() {
        if (this.isStandalone()) {
            this.hideInstallButton();
        }
    }

    // عرض إشعار التحديث
    showUpdateNotification() {
        const notification = document.getElementById('update-notification');
        if (notification) {
            notification.style.display = 'block';
        }
    }

    // إخفاء إشعار التحديث
    hideUpdateNotification() {
        const notification = document.getElementById('update-notification');
        if (notification) {
            notification.style.display = 'none';
        }
    }

    // معالجة تحديث التطبيق
    handleAppUpdate() {
        const updateButton = document.getElementById('update-button');
        if (updateButton) {
            updateButton.addEventListener('click', () => {
                this.updateApp();
            });
        }
    }

    // تحديث التطبيق
    updateApp() {
        if (this.swRegistration && this.swRegistration.waiting) {
            this.swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
            this.hideUpdateNotification();
            window.location.reload();
        }
    }

    // تشغيل الصلاة على النبي في الخلفية بصمت تام
    async playSalavatInBackground() {
        console.log('🎵 بدء تشغيل الصلاة على النبي في الخلفية...');

        try {
            // التحقق من الأذونات الصوتية
            if (!this.checkPermissions()) {
                console.log('❌ لا توجد أذونات صوتية لتشغيل الصلاة على النبي');
                return;
            }

            // إنشاء عنصر صوتي خفي تماماً
            const hiddenAudio = document.createElement('audio');
            hiddenAudio.src = 'Praise be to Muhammad.mp3';
            hiddenAudio.volume = 0.7; // مستوى صوت مناسب
            hiddenAudio.preload = 'auto';

            // إخفاء العنصر تماماً من DOM
            hiddenAudio.style.display = 'none';
            hiddenAudio.style.visibility = 'hidden';
            hiddenAudio.style.opacity = '0';
            hiddenAudio.style.position = 'absolute';
            hiddenAudio.style.left = '-9999px';
            hiddenAudio.style.top = '-9999px';
            hiddenAudio.muted = false;

            // منع ظهور أي أزرار تحكم
            hiddenAudio.controls = false;
            hiddenAudio.setAttribute('controlsList', 'nodownload nofullscreen noremoteplayback');
            hiddenAudio.setAttribute('disablePictureInPicture', 'true');

            // إضافة العنصر للصفحة بشكل خفي
            document.body.appendChild(hiddenAudio);

            // إعداد مستمعات الأحداث
            hiddenAudio.addEventListener('loadeddata', () => {
                console.log('✅ تم تحميل ملف الصلاة على النبي');
            });

            hiddenAudio.addEventListener('ended', () => {
                console.log('🔚 انتهى تشغيل الصلاة على النبي');
                // إزالة العنصر من DOM بعد الانتهاء
                if (hiddenAudio.parentNode) {
                    hiddenAudio.parentNode.removeChild(hiddenAudio);
                }
            });

            hiddenAudio.addEventListener('error', (e) => {
                console.error('❌ خطأ في تشغيل الصلاة على النبي:', e);
                // إزالة العنصر من DOM في حالة الخطأ
                if (hiddenAudio.parentNode) {
                    hiddenAudio.parentNode.removeChild(hiddenAudio);
                }
            });

            // محاولة التشغيل
            await hiddenAudio.play();
            console.log('✅ بدأ تشغيل الصلاة على النبي في الخلفية');

        } catch (error) {
            console.error('❌ خطأ في تشغيل الصلاة على النبي:', error);
        }
    }

    // تشغيل أذكار الصباح في الخلفية مع عرض العنوان
    async playMorningAdhkarInBackground() {
        console.log('🌅 بدء تشغيل أذكار الصباح في الخلفية...');

        try {
            // التحقق من الأذونات الصوتية
            if (!this.checkPermissions()) {
                console.log('❌ لا توجد أذونات صوتية لتشغيل أذكار الصباح');
                return;
            }

            // إنشاء عنصر صوتي خفي
            const hiddenAudio = document.createElement('audio');
            hiddenAudio.src = 'Doctrine Supplications and Remembrance.mp3';
            hiddenAudio.volume = 0.7;
            hiddenAudio.preload = 'auto';

            // إخفاء العنصر تماماً من DOM
            hiddenAudio.style.display = 'none';
            hiddenAudio.style.visibility = 'hidden';
            hiddenAudio.style.opacity = '0';
            hiddenAudio.style.position = 'absolute';
            hiddenAudio.style.left = '-9999px';
            hiddenAudio.style.top = '-9999px';
            hiddenAudio.muted = false;

            // منع ظهور أي أزرار تحكم
            hiddenAudio.controls = false;
            hiddenAudio.setAttribute('controlsList', 'nodownload nofullscreen noremoteplaybook');
            hiddenAudio.setAttribute('disablePictureInPicture', 'true');

            document.body.appendChild(hiddenAudio);

            // إعداد Media Session لعرض العنوان الصحيح في خلفية الهاتف
            hiddenAudio.addEventListener('loadstart', () => {
                if ('mediaSession' in navigator) {
                    navigator.mediaSession.metadata = new MediaMetadata({
                        title: 'أذكار الصباح',
                        artist: 'التطبيق الإسلامي',
                        album: 'الأذكار اليومية',
                        artwork: [
                            { src: 'icon-192x192.png', sizes: '192x192', type: 'image/png' },
                            { src: 'icon-512x512.png', sizes: '512x512', type: 'image/png' }
                        ]
                    });
                }
            });

            hiddenAudio.addEventListener('ended', () => {
                console.log('🔚 انتهى تشغيل أذكار الصباح');
                // إزالة Media Session
                if ('mediaSession' in navigator) {
                    navigator.mediaSession.metadata = null;
                }
                if (hiddenAudio.parentNode) {
                    hiddenAudio.parentNode.removeChild(hiddenAudio);
                }
            });

            hiddenAudio.addEventListener('error', (e) => {
                console.error('❌ خطأ في تشغيل أذكار الصباح:', e);
                // إزالة Media Session
                if ('mediaSession' in navigator) {
                    navigator.mediaSession.metadata = null;
                }
                if (hiddenAudio.parentNode) {
                    hiddenAudio.parentNode.removeChild(hiddenAudio);
                }
            });

            await hiddenAudio.play();
            console.log('✅ بدأ تشغيل أذكار الصباح في الخلفية');

        } catch (error) {
            console.error('❌ خطأ في تشغيل أذكار الصباح:', error);
        }
    }

    // تشغيل أذكار المساء في الخلفية مع عرض العنوان
    async playEveningAdhkarInBackground() {
        console.log('🌙 بدء تشغيل أذكار المساء في الخلفية...');

        try {
            // التحقق من الأذونات الصوتية
            if (!this.checkPermissions()) {
                console.log('❌ لا توجد أذونات صوتية لتشغيل أذكار المساء');
                return;
            }

            // إنشاء عنصر صوتي خفي
            const hiddenAudio = document.createElement('audio');
            hiddenAudio.src = 'Remembrance of the Evening.mp3';
            hiddenAudio.volume = 0.7;
            hiddenAudio.preload = 'auto';

            // إخفاء العنصر تماماً من DOM
            hiddenAudio.style.display = 'none';
            hiddenAudio.style.visibility = 'hidden';
            hiddenAudio.style.opacity = '0';
            hiddenAudio.style.position = 'absolute';
            hiddenAudio.style.left = '-9999px';
            hiddenAudio.style.top = '-9999px';
            hiddenAudio.muted = false;

            // منع ظهور أي أزرار تحكم
            hiddenAudio.controls = false;
            hiddenAudio.setAttribute('controlsList', 'nodownload nofullscreen noremoteplayback');
            hiddenAudio.setAttribute('disablePictureInPicture', 'true');

            document.body.appendChild(hiddenAudio);

            // إعداد Media Session لعرض العنوان في خلفية الهاتف عند بدء التشغيل
            hiddenAudio.addEventListener('loadstart', () => {
                if ('mediaSession' in navigator) {
                    navigator.mediaSession.metadata = new MediaMetadata({
                        title: 'أذكار المساء',
                        artist: 'التطبيق الإسلامي',
                        album: 'الأذكار اليومية',
                        artwork: [
                            { src: 'icon-192x192.png', sizes: '192x192', type: 'image/png' },
                            { src: 'icon-512x512.png', sizes: '512x512', type: 'image/png' }
                        ]
                    });
                }
            });

            hiddenAudio.addEventListener('ended', () => {
                console.log('🔚 انتهى تشغيل أذكار المساء');
                // إزالة Media Session
                if ('mediaSession' in navigator) {
                    navigator.mediaSession.metadata = null;
                }
                if (hiddenAudio.parentNode) {
                    hiddenAudio.parentNode.removeChild(hiddenAudio);
                }
            });

            hiddenAudio.addEventListener('error', (e) => {
                console.error('❌ خطأ في تشغيل أذكار المساء:', e);
                // إزالة Media Session
                if ('mediaSession' in navigator) {
                    navigator.mediaSession.metadata = null;
                }
                if (hiddenAudio.parentNode) {
                    hiddenAudio.parentNode.removeChild(hiddenAudio);
                }
            });

            await hiddenAudio.play();
            console.log('✅ بدأ تشغيل أذكار المساء في الخلفية');

        } catch (error) {
            console.error('❌ خطأ في تشغيل أذكار المساء:', error);
        }
    }

    // عرض عنوان الأذكار للمستخدم
    showAdhkarTitle(title) {
        // إزالة أي عنوان سابق
        const existingTitle = document.querySelector('.adhkar-title-notification');
        if (existingTitle) {
            existingTitle.remove();
        }

        // إنشاء عنصر العنوان
        const titleElement = document.createElement('div');
        titleElement.className = 'adhkar-title-notification fixed top-24 left-1/2 transform -translate-x-1/2 bg-primary text-white px-6 py-3 rounded-lg z-50 shadow-lg max-w-sm text-center';
        titleElement.innerHTML = `
            <div class="flex items-center justify-center gap-2">
                <i class="ri-volume-up-line"></i>
                <span class="font-semibold">${title}</span>
            </div>
        `;

        document.body.appendChild(titleElement);

        // إخفاء العنوان بعد 5 ثواني
        setTimeout(() => {
            if (titleElement.parentNode) {
                titleElement.style.opacity = '0';
                titleElement.style.transform = 'translate(-50%, -10px)';
                setTimeout(() => {
                    if (titleElement.parentNode) {
                        titleElement.parentNode.removeChild(titleElement);
                    }
                }, 300);
            }
        }, 5000);
    }

    // إعداد نظام الصلاة على النبي
    setupSalavatReminder() {
        console.log('✨ بدء إعداد نظام الصلاة على النبي...');

        // فحص كل دقيقة
        setInterval(() => {
            this.checkSalavatReminderTime();
        }, 60000);

        // فحص فوري عند التهيئة
        setTimeout(() => {
            this.checkSalavatReminderTime();
        }, 5000);
    }

    // التحقق من وقت الصلاة على النبي
    checkSalavatReminderTime() {
        try {
            const settings = JSON.parse(localStorage.getItem('appSettings') || '{}');

            // التحقق من تفعيل الصلاة على النبي
            if (!settings.salavatReminder) {
                return;
            }

            const now = new Date();
            const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
            const salavatTime = settings.salavatTime || '07:00'; // وقت افتراضي

            // التحقق من الوقت (فقط في الدقيقة الأولى)
            if (currentTime === salavatTime && now.getSeconds() < 30) {
                const today = now.toDateString();
                const lastPlayedSalavat = localStorage.getItem('lastPlayedSalavat');

                if (lastPlayedSalavat !== today) {
                    console.log('✨ حان وقت الصلاة على النبي!');
                    this.playSalavatInBackground();
                    localStorage.setItem('lastPlayedSalavat', today);
                }
            }
        } catch (error) {
            console.error('خطأ في فحص وقت الصلاة على النبي:', error);
        }
    }

    // إعداد نظام أذكار المساء
    setupEveningAdhkar() {
        console.log('🌙 بدء إعداد نظام أذكار المساء...');

        // فحص كل دقيقة
        setInterval(() => {
            this.checkEveningAdhkarTime();
        }, 60000);

        // فحص فوري عند التهيئة
        setTimeout(() => {
            this.checkEveningAdhkarTime();
        }, 5000);
    }

    // التحقق من وقت أذكار المساء
    checkEveningAdhkarTime() {
        try {
            const settings = JSON.parse(localStorage.getItem('appSettings') || '{}');

            // التحقق من تفعيل أذكار المساء
            if (!settings.eveningAdhkar) {
                return;
            }

            const now = new Date();
            const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
            const eveningTime = settings.eveningTime || '18:00';

            // التحقق من الوقت (فقط في الدقيقة الأولى)
            if (currentTime === eveningTime && now.getSeconds() < 30) {
                const today = now.toDateString();
                const lastPlayedEvening = localStorage.getItem('lastPlayedEvening');

                if (lastPlayedEvening !== today) {
                    console.log('🌙 حان وقت أذكار المساء!');
                    this.playEveningAdhkarInBackground();
                    localStorage.setItem('lastPlayedEvening', today);
                }
            }
        } catch (error) {
            console.error('خطأ في فحص وقت أذكار المساء:', error);
        }
    }

    // التحقق من الأذونات اللازمة (الصوت)
    checkPermissions() {
        const appPermissions = localStorage.getItem('appPermissions');
        if (!appPermissions) return false;

        try {
            const permissions = JSON.parse(appPermissions);
            // يجب أن يكون لديك إذن الصوت أو إذن خاص بالأذكار
            return permissions.audio === 'granted' || permissions['adhkar-audio'] === 'granted';
        } catch (error) {
            console.error('خطأ في قراءة الأذونات:', error);
            return false;
        }
    }
}

// Centralized Permission Manager
class CentralizedPermissionManager {
    constructor() {
        this.permissions = this.loadPermissions();
        this.currentLocation = null;
        this.audioContext = null;
        this.pendingRequests = new Map();
        this.initializeUI();
    }

    // تحميل حالة الأذونات من localStorage
    loadPermissions() {
        const stored = localStorage.getItem('appPermissions');
        return stored ? JSON.parse(stored) : {
            location: 'not-requested',
            motion: 'not-requested',
            notification: 'not-requested',
            audio: 'not-requested',
            'adhkar-audio': 'not-requested',
            'quran-audio': 'not-requested'
        };
    }

    // حفظ حالة الأذونات في localStorage
    savePermissions() {
        localStorage.setItem('appPermissions', JSON.stringify(this.permissions));
    }

    // تهيئة واجهة المستخدم
    initializeUI() {
        // لا حاجة لتحديث UI نافذة الأذونات لأنها تمت إزالتها
        // كل إدارة الأذونات ستكون من خلال صفحة الإعدادات
    }

    // طلب إذن محدد
    async requestPermission(permissionType, showNotification = true) {
        try {
            let result = 'denied';

            switch (permissionType) {
                case 'location':
                    result = await this.requestLocationPermission();
                    break;
                case 'motion':
                    result = await this.requestMotionSensorsPermission();
                    break;
                case 'notification':
                    result = await this.requestNotificationPermission();
                    break;
                case 'audio':
                case 'adhkar-audio':
                case 'quran-audio':
                    result = await this.requestAudioPermission();
                    break;
            }

            this.permissions[permissionType] = result;
            this.savePermissions();

            // إشعار النتيجة (فقط إذا كان مطلوباً وهذا طلب جديد)
            if (showNotification) {
                if (result === 'granted') {
                    this.showInternalNotification('تم منح الإذن بنجاح', `تم تفعيل ${this.getPermissionName(permissionType)}`);
                } else {
                    this.showInternalNotification('تم رفض الإذن', `لم يتم تفعيل ${this.getPermissionName(permissionType)}`);
                }
            }

            return result;

        } catch (error) {
            console.error(`Error requesting ${permissionType} permission:`, error);
            this.permissions[permissionType] = 'denied';
            this.savePermissions();
            return 'denied';
        }
    }

    // طلب إذن الموقع
    async requestLocationPermission() {
        if (!navigator.geolocation) {
            throw new Error('Geolocation is not supported');
        }

        return new Promise((resolve) => {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.currentLocation = {
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude
                    };
                    resolve('granted');
                },
                (error) => {
                    console.error('Location permission denied:', error);
                    resolve('denied');
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000
                }
            );
        });
    }

    // طلب إذن مستشعرات الحركة
    async requestMotionSensorsPermission() {
        if (typeof DeviceMotionEvent === 'undefined') {
            return 'denied';
        }

        if (typeof DeviceMotionEvent.requestPermission === 'function') {
            try {
                const permission = await DeviceMotionEvent.requestPermission();
                return permission === 'granted' ? 'granted' : 'denied';
            } catch (error) {
                return 'denied';
            }
        }

        // للمتصفحات التي لا تحتاج إذن صريح
        return 'granted';
    }

    // طلب إذن الإشعارات
    async requestNotificationPermission() {
        if (!('Notification' in window)) {
            return 'denied';
        }

        const permission = await Notification.requestPermission();
        return permission === 'granted' ? 'granted' : 'denied';
    }

    // طلب إذن الصوت
    async requestAudioPermission() {
        try {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }

            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }

            return 'granted';
        } catch (error) {
            console.error('Audio permission error:', error);
            return 'denied';
        }
    }

    // الحصول على اسم الإذن بالعربية
    getPermissionName(permissionType) {
        const names = {
            'location': 'مواقيت الصلاة',
            'motion': 'اتجاه القبلة',
            'notification': 'تنبيهات الأذان',
            'audio': 'صوت الأذان',
            'adhkar-audio': 'أذكار الصباح والمساء',
            'quran-audio': 'القرآن الصوتي'
        };
        return names[permissionType] || permissionType;
    }

    // عرض إشعار داخلي (فقط إذا لم يتم عرضه من قبل)
    showInternalNotification(title, body) {
        // فحص إذا كان هذا الإشعار قد تم عرضه من قبل
        const notificationKey = `notification_shown_${title.replace(/\s+/g, '_')}`;
        const wasShown = localStorage.getItem(notificationKey);

        if (wasShown === 'true') {
            return; // لا تعرض الإشعار إذا تم عرضه من قبل
        }

        const notificationElement = document.createElement('div');
        notificationElement.className = 'fixed top-24 left-1/2 transform -translate-x-1/2 bg-primary text-white px-6 py-3 rounded-lg z-50 shadow-lg max-w-sm text-center';
        notificationElement.innerHTML = `
            <div class="font-semibold mb-1">${title}</div>
            <div class="text-sm opacity-90">${body}</div>
        `;

        document.body.appendChild(notificationElement);

        // تسجيل أن هذا الإشعار تم عرضه
        localStorage.setItem(notificationKey, 'true');

        setTimeout(() => {
            if (notificationElement.parentNode) {
                notificationElement.style.opacity = '0';
                notificationElement.style.transform = 'translate(-50%, -10px)';
                setTimeout(() => {
                    if (notificationElement.parentNode) {
                        notificationElement.parentNode.removeChild(notificationElement);
                    }
                }, 300);
            }
        }, 3000);
    }

    // الحصول على أوقات الصلاة (متوافق مع الكود السابق)
    async getPrayerTimes(method = 4) {
        if (this.permissions.location !== 'granted' || !this.currentLocation) {
            await this.requestPermission('location');
        }

        if (this.permissions.location !== 'granted' || !this.currentLocation) {
            throw new Error('Location permission denied');
        }

        const response = await fetch(
            `https://api.aladhan.com/v1/timings?latitude=${this.currentLocation.latitude}&longitude=${this.currentLocation.longitude}&method=${method}`
        );
        const data = await response.json();
        return data.data.timings;
    }

    // إرسال إشعار (متوافق مع الكود السابق)
    sendNotification(title, body, options = {}) {
        if (this.permissions.notification === 'granted') {
            return new Notification(title, {
                body: body,
                icon: '/icons/icon-192x192.png',
                ...options
            });
        }
    }


}

// Activity Manager - إدارة النشاط
window.activityManager = {
    data: {
        daily: {
            quran: 0,
            tasbih: 0,
            azkar: 0,
            date: new Date().toDateString()
        },
        allTimeDays: [],
        activeDays: {},
        sessionStartTimes: {}
    },

    // بدء جلسة نشاط
    startSession: function(activity) {
        if (!this.data || !this.data.daily) {
            this.init();
        }

        this.data.daily[activity] = (this.data.daily[activity] || 0) + 1;
        this.sessionStartTimes[activity] = new Date();
        this.markActiveDay();
        this.saveData();
        this.updateActivityDisplay();
        console.log(`بدأت جلسة ${activity}`);
    },

    // إنهاء جلسة نشاط
    endSession: function(activity) {
        if (this.sessionStartTimes[activity]) {
            const sessionDuration = (new Date() - this.sessionStartTimes[activity]) / 1000 / 60;
            console.log(`انتهت جلسة ${activity} - المدة: ${Math.round(sessionDuration)} دقيقة`);
            delete this.sessionStartTimes[activity];
        }
    },

    // تسجيل يوم نشط
    markActiveDay: function() {
        if (!this.data) {
            this.init();
        }

        const today = new Date().toDateString();
        if (!this.data.allTimeDays.includes(today)) {
            this.data.allTimeDays.push(today);
        }
        if (!this.data.activeDays[today]) {
            this.data.activeDays[today] = true;
        }
    },

    // حساب الأيام النشطة
    calculateActiveDays: function() {
        if (!this.data || !this.data.allTimeDays) {
            return { weekDays: 0, monthDays: 0, totalDays: 0, longestStreak: 0 };
        }

        const today = new Date();
        const weekStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay());

        let weekDays = 0;
        let monthDays = 0;
        let longestStreak = 0;
        let currentStreak = 0;

        // حساب أيام الأسبوع
        for (let i = 0; i < 7; i++) {
            const day = new Date(weekStart);
            day.setDate(weekStart.getDate() + i);
            if (this.data.activeDays && this.data.activeDays[day.toDateString()]) {
                weekDays++;
            }
        }

        // حساب أيام الشهر
        const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
        for (let i = 1; i <= daysInMonth; i++) {
            const day = new Date(today.getFullYear(), today.getMonth(), i);
            if (this.data.activeDays && this.data.activeDays[day.toDateString()]) {
                monthDays++;
            }
        }

        // حساب أطول سلسلة
        if (this.data.allTimeDays && this.data.allTimeDays.length > 0) {
            const sortedDays = [...this.data.allTimeDays].sort();
            for (let i = 0; i < sortedDays.length; i++) {
                const currentDate = new Date(sortedDays[i]);
                const prevDate = i > 0 ? new Date(sortedDays[i-1]) : null;

                if (prevDate) {
                    const dayDiff = (currentDate - prevDate) / (1000 * 60 * 60 * 24);
                    if (dayDiff === 1) {
                        currentStreak++;
                    } else {
                        longestStreak = Math.max(longestStreak, currentStreak);
                        currentStreak = 1;
                    }
                } else {
                    currentStreak = 1;
                }
            }
            longestStreak = Math.max(longestStreak, currentStreak);
        }

        return {
            weekDays,
            monthDays,
            totalDays: this.data.allTimeDays ? this.data.allTimeDays.length : 0,
            longestStreak
        };
    },

    // تحديث عرض النشاط
    updateActivityDisplay: function() {
        try {
            const quranActivity = document.getElementById('quran-activity');
            const tasbihActivity = document.getElementById('tasbih-activity');
            const azkarActivity = document.getElementById('azkar-activity');
            const weekDaysEl = document.getElementById('week-days');
            const monthDaysEl = document.getElementById('month-days');
            const totalDaysEl = document.getElementById('total-days');
            const streakDaysEl = document.getElementById('streak-days');

            if (!this.data || !this.data.daily) {
                this.init();
            }

            if (quranActivity && tasbihActivity && azkarActivity) {
                quranActivity.textContent = `${this.data.daily.quran || 0} دخول`;
                tasbihActivity.textContent = `${this.data.daily.tasbih || 0} مرة`;
                azkarActivity.textContent = `${this.data.daily.azkar || 0} دخول`;
            }

            const stats = this.calculateActiveDays();
            if (weekDaysEl) weekDaysEl.textContent = `${stats.weekDays} أيام`;
            if (monthDaysEl) monthDaysEl.textContent = `${stats.monthDays} يوم`;
            if (totalDaysEl) totalDaysEl.textContent = `${stats.totalDays} يوم`;
            if (streakDaysEl) streakDaysEl.textContent = `${stats.longestStreak}`;
        } catch (error) {
            console.error('خطأ في تحديث عرض النشاط:', error);
        }
    },

    // حفظ البيانات
    saveData: function() {
        try {
            if (this.data) {
                localStorage.setItem('appActivityData', JSON.stringify(this.data));
            }
        } catch (error) {
            console.error('خطأ في حفظ البيانات:', error);
        }
    },

    // تحميل البيانات
    loadData: function() {
        try {
            const saved = localStorage.getItem('appActivityData');
            if (saved) {
                this.data = JSON.parse(saved);

                const today = new Date().toDateString();
                if (!this.data.daily || this.data.daily.date !== today) {
                    this.data.daily = {
                        quran: 0,
                        tasbih: 0,
                        azkar: 0,
                        date: today
                    };
                    this.saveData();
                }

                if (!this.data.allTimeDays) this.data.allTimeDays = [];
                if (!this.data.activeDays) this.data.activeDays = {};
                if (!this.data.sessionStartTimes) this.data.sessionStartTimes = {};
            } else {
                this.data = {
                    daily: {
                        quran: 0,
                        tasbih: 0,
                        azkar: 0,
                        date: new Date().toDateString()
                    },
                    allTimeDays: [],
                    activeDays: {},
                    sessionStartTimes: {}
                };
                this.saveData();
            }
            this.updateActivityDisplay();
        } catch (error) {
            console.error('خطأ في تحميل البيانات:', error);
        }
    },

    // تهيئة النظام
    init: function() {
        this.sessionStartTimes = this.sessionStartTimes || {};
        this.loadData();

        setInterval(() => {
            this.updateActivityDisplay();
        }, 30000);
    }
};

// Prayer Times Handler with Audio Support
document.addEventListener('DOMContentLoaded', () => {
    const prayerLocationElement = document.getElementById('prayer-location');

    let prayerTimesData = null;
    let countdownInterval = null;
    let audioNotificationQueue = [];
    let isPlayingAudio = false;
    let currentAudio = null;
    let playedToday = {
        fajr: { adhan: false, iqama: false },
        dhuhr: { adhan: false, iqama: false },
        asr: { adhan: false, iqama: false },
        maghrib: { adhan: false, iqama: false },
        isha: { adhan: false, iqama: false }
    };

    // إعادة تعيين حالة التشغيل في بداية كل يوم جديد
    const resetDailyPlayback = () => {
        const today = new Date().toDateString();
        const lastResetDate = localStorage.getItem('lastResetDate');

        if (lastResetDate !== today) {
            playedToday = {
                fajr: { adhan: false, iqama: false },
                dhuhr: { adhan: false, iqama: false },
                asr: { adhan: false, iqama: false },
                maghrib: { adhan: false, iqama: false },
                isha: { adhan: false, iqama: false }
            };
            localStorage.setItem('lastResetDate', today);
            localStorage.setItem('playedToday', JSON.stringify(playedToday));
            console.log('🔄 تم إعادة تعيين حالة التشغيل ليوم جديد');
        } else {
            const saved = localStorage.getItem('playedToday');
            if (saved) {
                playedToday = JSON.parse(saved);
            }
        }
    };

    // حفظ حالة التشغيل
    const savePlayedState = () => {
        localStorage.setItem('playedToday', JSON.stringify(playedToday));
    };

    // التحقق من الإعدادات الصوتية
    const checkAudioSettings = () => {
        const savedSettings = localStorage.getItem('appSettings');
        const appPermissions = localStorage.getItem('appPermissions');

        let settings = {};
        let permissions = {};

        try {
            settings = savedSettings ? JSON.parse(savedSettings) : {};
            permissions = appPermissions ? JSON.parse(appPermissions) : {};
        } catch (error) {
            console.error('خطأ في تحليل الإعدادات:', error);
        }

        return {
            adhanAudio: settings.adhanAudio !== false && permissions.audio === 'granted',
            notification: permissions.notification === 'granted'
        };
    };

    // تشغيل الملف الصوتي
    const playAudioFile = async (fileName, title, onEnd = null) => {
        if (isPlayingAudio) {
            console.log('🔊 يتم تشغيل صوت آخر حالياً');
            return false;
        }

        const audioSettings = checkAudioSettings();
        if (!audioSettings.adhanAudio) {
            console.log('❌ تشغيل الصوت غير مفعل في الإعدادات');
            return false;
        }

        try {
            // إيقاف أي صوت حالي
            if (currentAudio) {
                currentAudio.pause();
                currentAudio = null;
            }

            isPlayingAudio = true;
            currentAudio = new Audio(fileName);
            currentAudio.volume = 0.8;
            currentAudio.preload = 'auto';

            // تم إزالة Media Session لمنع ظهور المشغل في خلفية الهاتف

            // مستمعات الأحداث
            currentAudio.addEventListener('ended', () => {
                console.log(`🔚 انتهى تشغيل ${title}`);
                isPlayingAudio = false;
                currentAudio = null;

                if (onEnd && typeof onEnd === 'function') {
                    onEnd();
                }

                // تشغيل الملف التالي في القائمة إن وجد
                setTimeout(() => {
                    processAudioQueue();
                }, 1000);
            });

            currentAudio.addEventListener('error', (e) => {
                console.error(`❌ خطأ في تشغيل ${title}:`, e);
                isPlayingAudio = false;
                currentAudio = null;

                // محاولة تشغيل الملف التالي
                setTimeout(() => {
                    processAudioQueue();
                }, 500);
            });

            currentAudio.addEventListener('loadeddata', () => {
                console.log(`✅ تم تحميل ملف ${title}`);
            });

            // محاولة التشغيل
            await currentAudio.play();
            console.log(`🔊 بدأ تشغيل ${title}`);

            // إظهار إشعار إذا كان مفعلاً
            if (audioSettings.notification) {
                showAudioNotification(title);
            }

            return true;

        } catch (error) {
            console.error(`❌ خطأ في تشغيل ${fileName}:`, error);
            isPlayingAudio = false;
            currentAudio = null;

            // محاولة التشغيل عند التفاعل
            const playOnInteraction = async () => {
                try {
                    if (currentAudio) {
                        await currentAudio.play();
                        console.log(`✅ تم تشغيل ${title} بعد التفاعل`);
                        document.removeEventListener('click', playOnInteraction);
                    }
                } catch (e) {
                    console.error('فشل التشغيل حتى مع التفاعل:', e);
                }
            };

            document.addEventListener('click', playOnInteraction, { once: true });
            return false;
        }
    };

    // إظهار إشعار التشغيل
    const showAudioNotification = (title) => {
        if ('Notification' in window && Notification.permission === 'granted') {
            const notification = new Notification(title, {
                body: `يتم تشغيل ${title}`,
                icon: '/icon-192x192.png',
                tag: 'prayer-audio'
            });

            setTimeout(() => {
                notification.close();
            }, 5000);
        }

        // إظهار رسالة في الواجهة
        showInAppNotification(title);
    };

    // إظهار رسالة في التطبيق
    const showInAppNotification = (title) => {
        const existingNotification = document.querySelector('.prayer-audio-notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = 'prayer-audio-notification fixed top-24 left-1/2 transform -translate-x-1/2 bg-primary text-white px-6 py-3 rounded-lg z-50 shadow-lg max-w-sm text-center';
        notification.innerHTML = `
            <div class="flex items-center justify-center gap-2">
                <i class="ri-volume-up-line"></i>
                <span class="font-semibold">${title}</span>
            </div>
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.opacity = '0';
                notification.style.transform = 'translate(-50%, -10px)';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }
        }, 4000);
    };

    // إضافة ملف صوتي إلى القائمة
    const addToAudioQueue = (fileName, title, prayerKey, type) => {
        audioNotificationQueue.push({
            fileName,
            title,
            prayerKey,
            type
        });

        console.log(`📝 تم إضافة ${title} إلى قائمة التشغيل`);

        if (!isPlayingAudio) {
            processAudioQueue();
        }
    };

    // معالجة قائمة التشغيل
    const processAudioQueue = async () => {
        if (audioNotificationQueue.length === 0 || isPlayingAudio) {
            return;
        }

        const nextAudio = audioNotificationQueue.shift();
        const { fileName, title, prayerKey, type } = nextAudio;

        // تحديث حالة التشغيل
        if (playedToday[prayerKey]) {
            playedToday[prayerKey][type] = true;
            savePlayedState();
        }

        // تشغيل الملف
        await playAudioFile(fileName, title, () => {
            console.log(`✅ تم تشغيل ${title} بنجاح`);
        });
    };

    // التحقق من أوقات الأذان والإقامة
    const checkPrayerAudioTimes = () => {
        if (!prayerTimesData) return;

        const now = new Date();
        const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        const currentSeconds = now.getSeconds();

        // التحقق فقط في الثواني 0-5 لتجنب التكرار
        if (currentSeconds > 5) return;

        const prayers = [
            { key: 'fajr', name: 'الفجر', time: prayerTimesData.Fajr },
            { key: 'dhuhr', name: 'الظهر', time: prayerTimesData.Dhuhr },
            { key: 'asr', name: 'العصر', time: prayerTimesData.Asr },
            { key: 'maghrib', name: 'المغرب', time: prayerTimesData.Maghrib },
            { key: 'isha', name: 'العشاء', time: prayerTimesData.Isha }
        ];

        prayers.forEach(prayer => {
            const prayerTime = prayer.time;

            // التحقق من وقت الأذان
            if (currentTime === prayerTime && !playedToday[prayer.key].adhan) {
                console.log(`🕌 حان وقت أذان ${prayer.name}`);
                addToAudioQueue('ADHAAN.mp3', `أذان ${prayer.name}`, prayer.key, 'adhan');
            }

            // التحقق من وقت الإقامة
            const iqamaTime = getCustomIqamaTime(prayer.key);
            if (iqamaTime && currentTime === iqamaTime && !playedToday[prayer.key].iqama) {
                console.log(`🕌 حان وقت إقامة ${prayer.name}`);
                // تأخير الإقامة قليلاً بعد الأذان
                setTimeout(() => {
                    addToAudioQueue('Accomadation.mp3', `إقامة ${prayer.name}`, prayer.key, 'iqama');
                }, 2000);
            }
        });
    };

    // الحصول على وقت الإقامة المخصص
    const getCustomIqamaTime = (prayerKey) => {
        try {
            const savedSettings = localStorage.getItem('appSettings');
            if (savedSettings) {
                const settings = JSON.parse(savedSettings);
                const iqamaTimeKey = `${prayerKey}Iqama`;
                return settings[iqamaTimeKey] || null;
            }
        } catch (error) {
            console.error('خطأ في تحميل وقت الإقامة:', error);
        }
        return null;
    };

    const loadPrayerTimes = async () => {
        try {
            const timings = await window.permissionManager.getPrayerTimes();
            prayerTimesData = timings;

            // الحصول على اسم المدينة والدولة
            const geoResponse = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${window.permissionManager.currentLocation.latitude}&longitude=${window.permissionManager.currentLocation.longitude}&localityLanguage=ar`);
            const geoData = await geoResponse.json();
            const city = geoData.city || geoData.locality || 'موقع غير معروف';
            const country = geoData.countryName || 'غير محدد';

            const prayerLocationElement = document.getElementById('prayer-location');
            if (prayerLocationElement) {
                prayerLocationElement.textContent = `${city} - ${country}`;
            }

            // تنسيق الوقت
            const formatTime = (time24) => {
                if (!time24) return '...';
                const [hour, minute] = time24.split(':');
                let hour12 = parseInt(hour, 10) % 12;
                if (hour12 === 0) hour12 = 12;
                return `${hour12}:${minute}`;
            };

            // تحديث أوقات الصلاة
            document.getElementById('fajr-time').textContent = formatTime(timings.Fajr);
            document.getElementById('sunrise-time').textContent = formatTime(timings.Sunrise);
            document.getElementById('dhuhr-time').textContent = formatTime(timings.Dhuhr);
            document.getElementById('asr-time').textContent = formatTime(timings.Asr);
            document.getElementById('maghrib-time').textContent = formatTime(timings.Maghrib);
            document.getElementById('isha-time').textContent = formatTime(timings.Isha);

            // بدء العد التنازلي
            startPrayerCountdown();

            // إعادة تعيين حالة التشغيل
            resetDailyPlayback();

            console.log('✅ تم تحميل مواقيت الصلاة وإعداد النظام الصوتي');

        } catch (error) {
            console.error("Could not fetch prayer times:", error);
            const prayerLocationElement = document.getElementById('prayer-location');
            if (prayerLocationElement) {
                prayerLocationElement.textContent = 'غير قادر على تحديد الموقع';
            }
        }
    };

    const updateCurrentPrayerHighlight = (currentPrayerKey) => {
        // إزالة الفئة النشطة من جميع البطاقات
        const prayerCards = ['fajr-card', 'sunrise-card', 'dhuhr-card', 'asr-card', 'maghrib-card', 'isha-card'];
        prayerCards.forEach(cardId => {
            const card = document.getElementById(cardId);
            if (card) {
                card.classList.remove('prayer-card-active');
                card.classList.add('bg-white/10');
                // تحديث لون النص
                const textElements = card.querySelectorAll('p');
                textElements.forEach(el => {
                    if (el.classList.contains('text-white')) {
                        el.classList.remove('text-white');
                        el.classList.add('text-white/80');
                    }
                });
            }
        });

        // إضافة الفئة النشطة للصلاة الحالية
        const currentCard = document.getElementById(`${currentPrayerKey}-card`);
        if (currentCard) {
            currentCard.classList.remove('bg-white/10');
            currentCard.classList.add('prayer-card-active');
            // تحديث لون النص للصلاة النشطة
            const textElements = currentCard.querySelectorAll('p');
            textElements.forEach(el => {
                if (el.classList.contains('text-white/80')) {
                    el.classList.remove('text-white/80');
                    el.classList.add('text-white');
                }
            });
        }
    };

    const getCustomIqamaDelay = (prayerKey) => {
        try {
            const savedSettings = localStorage.getItem('appSettings');
            if (savedSettings) {
                const settings = JSON.parse(savedSettings);
                const iqamaTimeKey = `${prayerKey}Iqama`;
                if (settings[iqamaTimeKey]) {
                    // تحويل وقت الإقامة إلى دقائق من بداية اليوم
                    const iqamaTime = settings[iqamaTimeKey];
                    const [hours, minutes] = iqamaTime.split(':');
                    const iqamaTimeInMinutes = parseInt(hours) * 60 + parseInt(minutes);

                    // الحصول على وقت الأذان الحالي وتحويله إلى دقائق
                    const prayerTimeMap = {
                        'fajr': prayerTimesData.Fajr,
                        'dhuhr': prayerTimesData.Dhuhr,
                        'asr': prayerTimesData.Asr,
                        'maghrib': prayerTimesData.Maghrib,
                        'isha': prayerTimesData.Isha
                    };

                    const prayerTime = prayerTimeMap[prayerKey];
                    if (prayerTime) {
                        const [pHours, pMinutes] = prayerTime.split(':');
                        const prayerTimeInMinutes = parseInt(pHours) * 60 + parseInt(pMinutes);

                        // حساب الفرق بالدقائق
                        let delayMinutes = iqamaTimeInMinutes - prayerTimeInMinutes;
                        if (delayMinutes < 0) delayMinutes += 24 * 60; // إذا كان الوقت في اليوم التالي

                        return Math.max(1, delayMinutes); // على الأقل دقيقة واحدة
                    }
                }
            }
        } catch (error) {
            console.error('خطأ في تحميل أوقات الإقامة المخصصة:', error);
        }
        return 15; // القيمة الافتراضية 15 دقيقة
    };

    const startPrayerCountdown = () => {
        if (countdownInterval) {
            clearInterval(countdownInterval);
        }

        const updateCountdown = () => {
            if (!prayerTimesData) return;

            const now = new Date();
            const currentTime = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

            // التحقق من أوقات التشغيل الصوتي
            checkPrayerAudioTimes();

            // قائمة الصلوات مع أوقاتها (بترتيب زمني صحيح)
            const prayers = [
                { name: 'الفجر', time: prayerTimesData.Fajr, key: 'fajr' },
                { name: 'الظهر', time: prayerTimesData.Dhuhr, key: 'dhuhr' },
                { name: 'العصر', time: prayerTimesData.Asr, key: 'asr' },
                { name: 'المغرب', time: prayerTimesData.Maghrib, key: 'maghrib' },
                { name: 'العشاء', time: prayerTimesData.Isha, key: 'isha' }
            ];

            // العثور على الصلاة القادمة الصحيحة
            let nextPrayer = null;
            let nextPrayerTime = 0;

            // البحث عن أول صلاة لم يحن وقتها بعد
            for (let i = 0; i < prayers.length; i++) {
                if (!prayers[i].time) continue;

                const [hours, minutes] = prayers[i].time.split(':');
                const prayerTime = parseInt(hours) * 3600 + parseInt(minutes) * 60;

                if (prayerTime > currentTime) {
                    nextPrayer = prayers[i];
                    nextPrayerTime = prayerTime;
                    break;
                }
            }

            // إذا لم نجد صلاة اليوم، فالصلاة القادمة هي فجر الغد
            if (!nextPrayer) {
                nextPrayer = prayers[0]; // الفجر
                const [hours, minutes] = nextPrayer.time.split(':');
                nextPrayerTime = parseInt(hours) * 3600 + parseInt(minutes) * 60 + (24 * 3600);
            }

            // تحديث إضاءة الصلاة القادمة (وليس الحالية)
            if (nextPrayer) {
                updateCurrentPrayerHighlight(nextPrayer.key);
            }

            // تحديث اسم الصلاة القادمة
            const nextPrayerNameEl = document.getElementById('next-prayer-name');
            if (nextPrayerNameEl && nextPrayer) {
                nextPrayerNameEl.textContent = nextPrayer.name;
            }

            // حساب الوقت المتبقي للأذان
            let timeDiff = nextPrayerTime - currentTime;
            if (timeDiff < 0) {
                timeDiff += 24 * 3600;
            }

            const hoursLeft = Math.floor(timeDiff / 3600);
            const minutesLeft = Math.floor((timeDiff % 3600) / 60);
            const secondsLeft = timeDiff % 60;

            const adhanCountdownEl = document.getElementById('adhan-countdown');
            if (adhanCountdownEl) {
                adhanCountdownEl.textContent = `${String(hoursLeft).padStart(2, '0')}:${String(minutesLeft).padStart(2, '0')}:${String(secondsLeft).padStart(2, '0')}`;
            }

            // حساب الوقت المتبقي للإقامة باستخدام التوقيت المخصص من الإعدادات
            const iqamaDelay = getCustomIqamaDelay(nextPrayer.key);
            const iqamaTimeDiff = timeDiff + (iqamaDelay * 60);
            const iqamaHours = Math.floor(iqamaTimeDiff / 3600);
            const iqamaMinutes = Math.floor((iqamaTimeDiff % 3600) / 60);
            const iqamaSeconds = iqamaTimeDiff % 60;

            const iqamaCountdownEl = document.getElementById('iqama-countdown');
            if (iqamaCountdownEl) {
                iqamaCountdownEl.textContent = `${String(iqamaHours).padStart(2, '0')}:${String(iqamaMinutes).padStart(2, '0')}:${String(iqamaSeconds).padStart(2, '0')}`;
            }
        };

        updateCountdown();
        countdownInterval = setInterval(updateCountdown, 1000);
    };



    // تحميل أوقات الصلاة مباشرة عند تحميل الصفحة
    loadPrayerTimes();
});

// دالة تحديث صورة الملف الشخصي
function updateUserProfileImage() {
    console.log('🔄 محاولة تحديث صورة الملف الشخصي...');
    try {
        const userData = localStorage.getItem('currentUser');
        console.log('📊 بيانات المستخدم من localStorage:', userData);
        
        if (userData) {
            const user = JSON.parse(userData);
            const profileButton = document.getElementById('profile-button');
            console.log('👤 بيانات المستخدم المفسرة:', user);
            console.log('🎯 عنصر زر الملف الشخصي:', profileButton);
            
            if (profileButton && user.photoURL) {
                console.log('🖼️ محاولة تحميل الصورة من:', user.photoURL);
                
                // إنشاء عنصر صورة مع تحسينات
                const img = document.createElement('img');
                img.src = user.photoURL;
                img.alt = 'صورة المستخدم';
                img.className = 'w-8 h-8 rounded-full object-cover border-2 border-white/30 shadow-sm transition-transform hover:scale-105';
                img.loading = 'lazy'; // تحسين الأداء
                
                img.onerror = function() {
                    // في حالة فشل تحميل الصورة، العودة للأيقونة الافتراضية مع تأثير
                    profileButton.innerHTML = '<i class="ri-user-line text-white text-xl"></i>';
                    console.log('⚠️ فشل تحميل صورة الملف الشخصي، تم العودة للأيقونة الافتراضية');
                };
                
                img.onload = function() {
                    console.log('✅ تم تحميل صورة الملف الشخصي بنجاح');
                };
                
                // استبدال محتوى الزر بالصورة مع تأثير انيميشن
                profileButton.style.transition = 'all 0.3s ease';
                profileButton.innerHTML = '';
                profileButton.appendChild(img);
                
                console.log('✅ تم تحديث صورة الملف الشخصي');
            } else if (profileButton && user.displayName) {
                // إذا لم تكن هناك صورة، عرض الحرف الأول من الاسم
                const firstLetter = user.displayName.charAt(0).toUpperCase();
                profileButton.innerHTML = `<div class="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-sm">${firstLetter}</div>`;
                console.log('✅ تم تحديث الملف الشخصي بالحرف الأول من الاسم:', firstLetter);
            } else if (profileButton) {
                // عرض أيقونة مستخدم مع إشارة أنه مسجل دخوله
                profileButton.innerHTML = '<div class="relative"><i class="ri-user-line text-white text-xl"></i><div class="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border border-white"></div></div>';
                console.log('✅ تم تحديث الملف الشخصي بأيقونة مع إشارة تسجيل دخول');
            }
        } else {
            // إذا لم يكن هناك مستخدم، إعادة الأيقونة الافتراضية
            const profileButton = document.getElementById('profile-button');
            if (profileButton) {
                profileButton.innerHTML = '<i class="ri-user-line text-white text-xl"></i>';
                console.log('🔄 تم إعادة تعيين أيقونة الملف الشخصي للافتراضي');
            }
        }
    } catch (error) {
        console.error('❌ خطأ في تحديث صورة الملف الشخصي:', error);
        // في حالة الخطأ، العودة للأيقونة الافتراضية
        const profileButton = document.getElementById('profile-button');
        if (profileButton) {
            profileButton.innerHTML = '<i class="ri-user-line text-white text-xl"></i>';
        }
    }
}

// دالة تحديث حالة تسجيل الدخول عند تحميل الصفحة
function checkUserLoginStatus() {
    try {
        const userData = localStorage.getItem('currentUser');
        if (userData) {
            const user = JSON.parse(userData);
            if (user.isLoggedIn) {
                updateUserProfileImage();
                console.log('👤 المستخدم مسجل دخوله:', user.displayName || user.email);
            }
        }
    } catch (error) {
        console.error('❌ خطأ في فحص حالة تسجيل الدخول:', error);
    }
}

// App Navigation Handler
document.addEventListener('DOMContentLoaded', function() {
    // تهيئة نظام إدارة النشاط
    window.activityManager.init();
    
    // فحص حالة تسجيل الدخول وتحديث صورة الملف الشخصي
    checkUserLoginStatus();
    
    // فحص دوري كل 3 ثوان لحالة تسجيل الدخول وتحديث الصورة
    setInterval(() => {
        checkUserLoginStatus();
        updateUserProfileImage();
    }, 3000);

    // --- Elements ---
    const pageContainer = document.getElementById('page-container');
    const mainContent = document.querySelector('#page-container main');
    const header = document.querySelector('#page-container header');
    const bottomNav = document.getElementById('bottom-nav');

    // --- Iframe Containers ---
    const qiblaContainer = document.getElementById('qibla-iframe-container');
    const quranContainer = document.getElementById('quran-iframe-container');
    const prayertimesContainer = document.getElementById('prayertimes-iframe-container');
    const tasbihContainer = document.getElementById('tasbih-iframe-container');
    const audioPlayerContainer = document.getElementById('audioplayer-iframe-container');
    const pdfViewerContainer = document.getElementById('pdfviewer-iframe-container');
    const statisticsContainer = document.getElementById('statistics-iframe-container');
    const settingsContainer = document.getElementById('settings-iframe-container');
    const loginContainer = document.getElementById('login-iframe-container');
    const allIframes = [qiblaContainer, quranContainer, prayertimesContainer, tasbihContainer, audioPlayerContainer, pdfViewerContainer, statisticsContainer, settingsContainer, loginContainer];

    // --- Buttons ---
    const compassButton = document.getElementById('nav-compass-btn');
    const homeButton = document.getElementById('nav-home-btn');
    const chatButton = document.getElementById('chat-button');
    const quranButton = document.getElementById('quran-button');
    const prayerTimesCard = document.getElementById('prayer-times-card');
    const tasbihButton = document.getElementById('tasbih-button');
    const audioPlayerButton = document.getElementById('audio-player-button');
    const azkarButton = document.getElementById('azkar-button');
    const statsCard = document.getElementById('stats-card');
    const settingsButton = document.getElementById('settings-button');
    const profileButton = document.getElementById('profile-button');

    // --- Functions to show/hide screens ---
    window.showMainScreen = function() {
        // إنهاء أي جلسات نشطة
        if (window.activityManager) {
            ['quran', 'azkar', 'tasbih'].forEach(activity => {
                if (window.activityManager.sessionStartTimes[activity]) {
                    window.activityManager.endSession(activity);
                }
            });
        }

        mainContent.style.display = 'block';
        header.style.display = 'flex';
        bottomNav.style.display = 'block';
        allIframes.forEach(frame => frame.style.display = 'none');
    }

    function showScreen(containerToShow) {
        mainContent.style.display = 'none';
        header.style.display = 'none';

        allIframes.forEach(container => {
            container.style.display = (container === containerToShow) ? 'block' : 'none';
        });

        const pagesWithoutNav = [quranContainer, prayertimesContainer, tasbihContainer, audioPlayerContainer, pdfViewerContainer, statisticsContainer, settingsContainer, loginContainer];
        bottomNav.style.display = pagesWithoutNav.includes(containerToShow) ? 'none' : 'block';
    }

    // --- Event Listeners ---
    homeButton.addEventListener('click', (e) => { 
        e.preventDefault(); 
        window.showMainScreen(); 
    });

    compassButton.addEventListener('click', (e) => { 
        e.preventDefault(); 
        showScreen(qiblaContainer); 
    });

    quranButton.addEventListener('click', (e) => { 
        e.preventDefault(); 
        showScreen(quranContainer); 
        setTimeout(() => {
            if (window.activityManager && typeof window.activityManager.startSession === 'function') {
                window.activityManager.startSession('quran');
            }
        }, 100);
    });

    // تم إلغاء النقر على حاوية مواقيت الصلاة لتعمل بشكل مستقل

    tasbihButton.addEventListener('click', (e) => { 
        e.preventDefault(); 
        showScreen(tasbihContainer); 
        setTimeout(() => {
            if (window.activityManager && typeof window.activityManager.startSession === 'function') {
                window.activityManager.startSession('tasbih');
            }
        }, 100);
    });

    audioPlayerButton.addEventListener('click', (e) => { 
        e.preventDefault(); 
        showScreen(audioPlayerContainer); 
    });

    azkarButton.addEventListener('click', (e) => { 
        e.preventDefault(); 
        showScreen(pdfViewerContainer); 
        setTimeout(() => {
            if (window.activityManager && typeof window.activityManager.startSession === 'function') {
                window.activityManager.startSession('azkar');
            }
        }, 100);
    });

    statsCard.addEventListener('click', (e) => { 
        e.preventDefault(); 
        showScreen(statisticsContainer); 
    });

    settingsButton.addEventListener('click', (e) => { 
        e.preventDefault(); 
        showScreen(settingsContainer); 
    });

    profileButton.addEventListener('click', (e) => { 
        e.preventDefault(); 
        
        // فحص إذا كان المستخدم مسجل دخوله
        const userData = localStorage.getItem('currentUser');
        if (userData) {
            try {
                const user = JSON.parse(userData);
                if (user.isLoggedIn) {
                    // إنشاء نافذة خيارات أكثر أناقة
                    const userOptionsModal = document.createElement('div');
                    userOptionsModal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
                    userOptionsModal.innerHTML = `
                        <div class="bg-white rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl">
                            ${user.photoURL ? `<img src="${user.photoURL}" alt="صورة المستخدم" class="w-20 h-20 rounded-full mx-auto mb-4 object-cover border-4 border-primary/20">` : `<div class="w-20 h-20 rounded-full mx-auto mb-4 bg-primary/10 flex items-center justify-center"><i class="ri-user-line text-primary text-3xl"></i></div>`}
                            <h3 class="text-xl font-bold text-gray-800 mb-2">${user.displayName || 'مستخدم'}</h3>
                            <p class="text-gray-600 text-sm mb-6">${user.email}</p>
                            <div class="flex gap-3">
                                <button id="logout-btn" class="flex-1 bg-red-500 text-white py-3 px-4 rounded-xl font-semibold hover:bg-red-600 transition-colors">
                                    <i class="ri-logout-box-line mr-2"></i>تسجيل الخروج
                                </button>
                                <button id="cancel-btn" class="flex-1 bg-gray-100 text-gray-700 py-3 px-4 rounded-xl font-semibold hover:bg-gray-200 transition-colors">
                                    إلغاء
                                </button>
                            </div>
                        </div>
                    `;
                    
                    document.body.appendChild(userOptionsModal);
                    
                    // معالجة الأزرار
                    userOptionsModal.querySelector('#logout-btn').addEventListener('click', () => {
                        // تسجيل الخروج
                        localStorage.removeItem('currentUser');
                        // إعادة تعيين أيقونة الملف الشخصي
                        profileButton.innerHTML = '<i class="ri-user-line text-white text-xl"></i>';
                        console.log('👋 تم تسجيل الخروج بنجاح');
                        
                        // إزالة النافذة
                        document.body.removeChild(userOptionsModal);
                        
                        // إظهار رسالة وداع
                        const goodbyeNotification = document.createElement('div');
                        goodbyeNotification.className = 'fixed top-24 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white px-6 py-3 rounded-lg z-50 shadow-lg max-w-sm text-center';
                        goodbyeNotification.innerHTML = `
                            <div class="flex items-center justify-center gap-2">
                                <i class="ri-logout-box-line"></i>
                                <span class="font-semibold">تم تسجيل الخروج بنجاح 👋</span>
                            </div>
                        `;
                        
                        document.body.appendChild(goodbyeNotification);
                        
                        setTimeout(() => {
                            if (goodbyeNotification.parentNode) {
                                goodbyeNotification.style.opacity = '0';
                                goodbyeNotification.style.transform = 'translate(-50%, -10px)';
                                setTimeout(() => {
                                    if (goodbyeNotification.parentNode) {
                                        goodbyeNotification.parentNode.removeChild(goodbyeNotification);
                                    }
                                }, 300);
                            }
                        }, 3000);
                    });
                    
                    userOptionsModal.querySelector('#cancel-btn').addEventListener('click', () => {
                        document.body.removeChild(userOptionsModal);
                    });
                    
                    // إغلاق عند النقر خارج النافذة
                    userOptionsModal.addEventListener('click', (e) => {
                        if (e.target === userOptionsModal) {
                            document.body.removeChild(userOptionsModal);
                        }
                    });
                    
                    return;
                }
            } catch (error) {
                console.error('خطأ في معالجة بيانات المستخدم:', error);
            }
        }
        
        // إذا لم يكن مسجل دخوله، الانتقال لصفحة تسجيل الدخول
        showScreen(loginContainer);
    });

    chatButton.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        // يمكن إضافة وظيفة الدردشة هنا لاحقاً
        console.log('تم النقر على زر الدردشة');
        alert('ميزة الدردشة قيد التطوير');
    });
});

// Centralized Iframe Communication Handler
document.addEventListener('DOMContentLoaded', function() {
    // جسر التواصل المركزي مع الصفحات الفرعية
    window.addEventListener('message', function(event) {
        const { data } = event; // استخراج data من event

        // رسائل الإغلاق
        const closeMessages = [
            'closeQuran', 
            'closePrayerTimes', 
            'closeTasbih', 
            'closeAudioPlayer', 
            'closePdfViewer', 
            'closeStatistics',
            'closeQibla',
            'closeSettings',
            'closeAdhkar',  // إضافة رسالة الأذكار
            'closeAzkar',   // إضافة رسالة بديلة
            'adhkarClosed',  // تأكيد إغلاق الأذكار
            'loginClosed' // رسالة إغلاق صفحة تسجيل الدخول
        ];

        if (closeMessages.includes(data)) {
            console.log(`✅ تم استقبال رسالة إغلاق: ${data}`);

            try {
                // إنهاء جلسات النشاط
                if (window.activityManager && window.activityManager.sessionStartTimes) {
                    Object.keys(window.activityManager.sessionStartTimes).forEach(activity => {
                        window.activityManager.endSession(activity);
                    });
                }

                // العودة للشاشة الرئيسية
                if (window.showMainScreen) {
                    console.log('🏠 العودة للشاشة الرئيسية');
                    window.showMainScreen();
                } else {
                    console.error('❌ دالة showMainScreen غير موجودة');
                }

            } catch (error) {
                console.error('❌ خطأ في معالجة رسالة الإغلاق:', error);

                // كحل احتياطي، إعادة تحميل الصفحة
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            }

            return;
        }

        // معالجة طلبات الأذونات من الصفحات الفرعية
        if (data && typeof data === 'object') {
            const { type, permission, requestId, audioSrc, metadata } = data;

            switch (type) {
                case 'requestPermission':
                    handlePermissionRequest(event.source, permission, requestId);
                    break;



                case 'requestLocation':
                    handleLocationRequest(event.source, requestId);
                    break;

                case 'requestNotification':
                    handleNotificationRequest(event.source, data.title, data.body, data.options, requestId);
                    break;

                case 'checkPermission':
                    handlePermissionCheck(event.source, permission, requestId);
                    break;
            }
        }
    });

    // معالجة طلب إذن من صفحة فرعية
    async function handlePermissionRequest(source, permission, requestId) {
        try {
            const result = await window.permissionManager.requestPermission(permission);
            source.postMessage({
                type: 'permissionResponse',
                requestId: requestId,
                permission: permission,
                result: result
            }, '*');
        } catch (error) {
            source.postMessage({
                type: 'permissionResponse',
                requestId: requestId,
                permission: permission,
                result: 'denied',
                error: error.message
            }, '*');
        }
    }



    // معالجة طلب الموقع من صفحة فرعية
    async function handleLocationRequest(source, requestId) {
        try {
            const location = await window.permissionManager.requestLocationPermission();
            if (location === 'granted' && window.permissionManager.currentLocation) {
                source.postMessage({
                    type: 'locationResponse',
                    requestId: requestId,
                    result: 'success',
                    location: window.permissionManager.currentLocation
                }, '*');
            } else {
                source.postMessage({
                    type: 'locationResponse',
                    requestId: requestId,
                    result: 'denied'
                }, '*');
            }
        } catch (error) {
            source.postMessage({
                type: 'locationResponse',
                requestId: requestId,
                result: 'error',
                error: error.message
            }, '*');
        }
    }

    // معالجة طلب إرسال إشعار من صفحة فرعية
    async function handleNotificationRequest(source, title, body, options, requestId) {
        try {
            if (window.permissionManager.permissions.notification !== 'granted') {
                await window.permissionManager.requestPermission('notification');
            }

            if (window.permissionManager.permissions.notification === 'granted') {
                const notification = window.permissionManager.sendNotification(title, body, options);
                source.postMessage({
                    type: 'notificationResponse',
                    requestId: requestId,
                    result: 'success'
                }, '*');
            } else {
                source.postMessage({
                    type: 'notificationResponse',
                    requestId: requestId,
                    result: 'denied'
                }, '*');
            }
        } catch (error) {
            source.postMessage({
                type: 'notificationResponse',
                requestId: requestId,
                result: 'error',
                error: error.message
            }, '*');
        }
    }

    // فحص حالة إذن من صفحة فرعية
    function handlePermissionCheck(source, permission, requestId) {
        const status = window.permissionManager.permissions[permission] || 'not-requested';
        source.postMessage({
            type: 'permissionCheckResponse',
            requestId: requestId,
            permission: permission,
            status: status
        }, '*');
    }

    // معالجة التنقل للخلف
    window.addEventListener('popstate', function(event) {
        if (window.showMainScreen) {
            window.showMainScreen();
        }
    });

    // معالجة رسائل Service Worker
    navigator.serviceWorker.addEventListener('message', function(event) {
        const { type } = event.data || {};

        switch (type) {
            case 'stopAudio':
                // إيقاف جميع الأصوات
                if (window.permissionManager && window.permissionManager.audioContext) {
                    try {
                        window.permissionManager.audioContext.suspend();
                    } catch (error) {
                        console.error('خطأ في إيقاف الصوت:', error);
                    }
                }
                break;
        }
    });

    // مستمع لتحديث الإعدادات من صفحة الإعدادات
    window.addEventListener('message', function(event) {
        if (event.data && typeof event.data === 'object' && event.data.type === 'settingsUpdated') {
            console.log('📱 تم تحديث الإعدادات من صفحة الإعدادات');
            // لا نحتاج لإعادة تحميل مواقيت الصلاة، فقط تحديث العد التنازلي
            // العد التنازلي سيأخذ القيم الجديدة تلقائياً من localStorage
        } else if ((event.data && typeof event.data === 'string' && event.data === 'loginSuccess') || 
                   (event.data && typeof event.data === 'object' && event.data.type === 'loginSuccess')) {
            console.log('✅ تم تسجيل الدخول بنجاح، العودة للصفحة الرئيسية');
            
            // إخفاء صفحة تسجيل الدخول فوراً
            const loginContainer = document.getElementById('login-iframe-container');
            if (loginContainer) {
                loginContainer.style.display = 'none';
            }
            
            // تحديث صورة الملف الشخصي فوراً وبشكل متكرر للتأكد
            const updateProfileMultipleTimes = () => {
                updateUserProfileImage();
                checkUserLoginStatus();
            };
            
            updateProfileMultipleTimes();
            setTimeout(updateProfileMultipleTimes, 100);
            setTimeout(updateProfileMultipleTimes, 500);
            setTimeout(updateProfileMultipleTimes, 1000);
            
            // العودة للصفحة الرئيسية
            if (window.showMainScreen) {
                window.showMainScreen();
            }
            
            // إظهار رسالة ترحيب
            try {
                const userData = localStorage.getItem('currentUser');
                if (userData) {
                    const user = JSON.parse(userData);
                    const welcomeMessage = `مرحباً بك ${user.displayName || user.email}! 🎉`;
                    
                    // إنشاء إشعار ترحيب
                    const welcomeNotification = document.createElement('div');
                    welcomeNotification.className = 'fixed top-24 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-lg z-50 shadow-lg max-w-sm text-center';
                    welcomeNotification.innerHTML = `
                        <div class="flex items-center justify-center gap-2">
                            <i class="ri-check-circle-fill"></i>
                            <span class="font-semibold">${welcomeMessage}</span>
                        </div>
                    `;
                    
                    document.body.appendChild(welcomeNotification);
                    
                    setTimeout(() => {
                        if (welcomeNotification.parentNode) {
                            welcomeNotification.style.opacity = '0';
                            welcomeNotification.style.transform = 'translate(-50%, -10px)';
                            setTimeout(() => {
                                if (welcomeNotification.parentNode) {
                                    welcomeNotification.parentNode.removeChild(welcomeNotification);
                                }
                            }, 300);
                        }
                    }, 3000);
                }
            } catch (error) {
                console.error('خطأ في إظهار رسالة الترحيب:', error);
            }
        }
    });

    // دالة لفتح صفحة الإحصائيات
    function openStatistics() {
        const statisticsContainer = document.getElementById('statistics-iframe-container');
        if (statisticsContainer) {
            // إخفاء المحتوى الرئيسي
            const mainContent = document.querySelector('#page-container main');
            const header = document.querySelector('#page-container header');
            const bottomNav = document.getElementById('bottom-nav');
            const allIframes = [
                document.getElementById('qibla-iframe-container'),
                document.getElementById('quran-iframe-container'),
                document.getElementById('prayertimes-iframe-container'),
                document.getElementById('tasbih-iframe-container'),
                document.getElementById('audioplayer-iframe-container'),
                document.getElementById('pdfviewer-iframe-container'),
                document.getElementById('statistics-iframe-container'),
                document.getElementById('settings-iframe-container'),
                document.getElementById('login-iframe-container')
            ];

            if (mainContent) mainContent.style.display = 'none';
            if (header) header.style.display = 'none';
            if (bottomNav) bottomNav.style.display = 'none';

            // إخفاء جميع الإطارات الأخرى
            allIframes.forEach(container => {
                if (container && container !== statisticsContainer) {
                    container.style.display = 'none';
                }
            });

            // إظهار حاوية الإحصائيات
            statisticsContainer.style.display = 'block';

            // تسجيل جلسة نشاط جديدة للإحصائيات
            if (window.activityManager && typeof window.activityManager.startSession === 'function') {
                window.activityManager.startSession('statistics');
            }

            console.log('✅ تم الانتقال لصفحة الإحصائيات بنجاح');
        } else {
            console.error('❌ حاوية الإحصائيات غير موجودة!');
        }
    }
});

// إنشاء مثيل من PWAManager
window.pwaManager = new PWAManager();

// إنشاء مثيل من المدير المركزي للأذونات
window.permissionManager = new CentralizedPermissionManager();