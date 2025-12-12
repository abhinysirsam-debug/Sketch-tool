// =========================================
// THEME MANAGEMENT
// =========================================

/**
 * Initialize theme from localStorage or system preference
 */
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
    } else if (systemPrefersDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
    }
}

/**
 * Toggle between light and dark themes
 */
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
}

// =========================================
// MOBILE MENU TOGGLE
// =========================================

/**
 * Toggle mobile navigation menu
 */
function toggleMobileMenu() {
    const navMenu = document.getElementById('navMenu');
    const mobileToggle = document.getElementById('mobileToggle');
    
    navMenu.classList.toggle('active');
    mobileToggle.classList.toggle('active');
}

// =========================================
// FAQ ACCORDION
// =========================================

/**
 * Initialize FAQ accordion functionality
 */
function initializeFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        question.addEventListener('click', () => {
            // Close other items
            faqItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                }
            });
            
            // Toggle current item
            item.classList.toggle('active');
        });
    });
}

// =========================================
// FORM VALIDATION
// =========================================

/**
 * Validate email format
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Show error message for form field
 */
function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const formGroup = field.parentElement;
    const errorElement = formGroup.querySelector('.error-message');
    
    formGroup.classList.add('error');
    if (errorElement) {
        errorElement.textContent = message;
    }
}

/**
 * Clear error message for form field
 */
function clearError(fieldId) {
    const field = document.getElementById(fieldId);
    const formGroup = field.parentElement;
    
    formGroup.classList.remove('error');
}

/**
 * Validate contact form
 */
function validateContactForm(e) {
    e.preventDefault();
    
    // Clear previous errors
    clearError('name');
    clearError('email');
    clearError('subject');
    clearError('message');
    
    let isValid = true;
    
    // Validate name
    const name = document.getElementById('name').value.trim();
    if (name.length < 2) {
        showError('name', 'Name must be at least 2 characters long');
        isValid = false;
    }
    
    // Validate email
    const email = document.getElementById('email').value.trim();
    if (!isValidEmail(email)) {
        showError('email', 'Please enter a valid email address');
        isValid = false;
    }
    
    // Validate subject
    const subject = document.getElementById('subject').value.trim();
    if (subject.length < 5) {
        showError('subject', 'Subject must be at least 5 characters long');
        isValid = false;
    }
    
    // Validate message
    const message = document.getElementById('message').value.trim();
    if (message.length < 10) {
        showError('message', 'Message must be at least 10 characters long');
        isValid = false;
    }
    
    if (isValid) {
        // Hide form and show success message
        const form = document.getElementById('contactForm');
        const successMessage = document.getElementById('successMessage');
        
        form.style.display = 'none';
        successMessage.style.display = 'block';
        
        // Reset form after 3 seconds
        setTimeout(() => {
            form.reset();
            form.style.display = 'block';
            successMessage.style.display = 'none';
        }, 5000);
    }
}

/**
 * Handle newsletter form submission
 */
function handleNewsletterSubmit(e) {
    e.preventDefault();
    
    const emailInput = e.target.querySelector('input[type="email"]');
    const email = emailInput.value.trim();
    
    if (isValidEmail(email)) {
        alert('Thank you for subscribing! We\'ll keep you updated.');
        emailInput.value = '';
    } else {
        alert('Please enter a valid email address.');
    }
}

// =========================================
// PHOTO TO SKETCH CONVERTER
// =========================================

let originalImage = null;
let currentIntensity = 50;
let currentSmoothness = 3;

/**
 * Initialize the photo converter
 */
function initializeConverter() {
    const uploadArea = document.getElementById('uploadArea');
    const imageInput = document.getElementById('imageInput');
    const intensitySlider = document.getElementById('intensitySlider');
    const smoothnessSlider = document.getElementById('smoothnessSlider');
    const downloadBtn = document.getElementById('downloadBtn');
    const resetBtn = document.getElementById('resetBtn');
    
    if (!uploadArea) return; // Not on home page
    
    // Click to upload
    uploadArea.addEventListener('click', () => {
        imageInput.click();
    });
    
    // Drag and drop handlers
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleImageUpload(files[0]);
        }
    });
    
    // File input change
    imageInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleImageUpload(e.target.files[0]);
        }
    });
    
    // Slider changes
    intensitySlider.addEventListener('input', (e) => {
        currentIntensity = parseInt(e.target.value);
        document.getElementById('intensityValue').textContent = currentIntensity;
        if (originalImage) {
            convertToSketch();
        }
    });
    
    smoothnessSlider.addEventListener('input', (e) => {
        currentSmoothness = parseInt(e.target.value);
        document.getElementById('smoothnessValue').textContent = currentSmoothness;
        if (originalImage) {
            convertToSketch();
        }
    });
    
    // Download button
    downloadBtn.addEventListener('click', downloadSketch);
    
    // Reset button
    resetBtn.addEventListener('click', resetConverter);
}

/**
 * Handle image upload
 */
function handleImageUpload(file) {
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
        alert('Please upload a valid image file (JPG, PNG, or WebP)');
        return;
    }
    
    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        alert('File size should not exceed 10MB');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            originalImage = img;
            displayImages();
            convertToSketch();
        };
        img.src = e.target.result;
    };
    
    reader.readAsDataURL(file);
}

/**
 * Display original and sketch images
 */
function displayImages() {
    // Hide upload area, show workspace
    document.getElementById('uploadArea').style.display = 'none';
    document.getElementById('converterWorkspace').style.display = 'block';
    
    // Display original image
    const originalImageElement = document.getElementById('originalImage');
    originalImageElement.src = originalImage.src;
}

/**
 * Convert image to sketch using Canvas API
 */
function convertToSketch() {
    const canvas = document.getElementById('sketchCanvas');
    const ctx = canvas.getContext('2d');
    
    // Set canvas size to match image
    canvas.width = originalImage.width;
    canvas.height = originalImage.height;
    
    // Draw original image
    ctx.drawImage(originalImage, 0, 0);
    
    // Get image data
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    // Convert to grayscale first
    for (let i = 0; i < data.length; i += 4) {
        const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
        data[i] = gray;
        data[i + 1] = gray;
        data[i + 2] = gray;
    }
    
    // Apply edge detection (Sobel filter approximation)
    const width = canvas.width;
    const height = canvas.height;
    const edgeData = new Uint8ClampedArray(data);
    
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const idx = (y * width + x) * 4;
            
            // Get surrounding pixels
            const tl = data[((y - 1) * width + (x - 1)) * 4];
            const t = data[((y - 1) * width + x) * 4];
            const tr = data[((y - 1) * width + (x + 1)) * 4];
            const l = data[(y * width + (x - 1)) * 4];
            const r = data[(y * width + (x + 1)) * 4];
            const bl = data[((y + 1) * width + (x - 1)) * 4];
            const b = data[((y + 1) * width + x) * 4];
            const br = data[((y + 1) * width + (x + 1)) * 4];
            
            // Sobel operator
            const gx = -tl - 2 * l - bl + tr + 2 * r + br;
            const gy = -tl - 2 * t - tr + bl + 2 * b + br;
            const edge = Math.sqrt(gx * gx + gy * gy);
            
            edgeData[idx] = 255 - Math.min(255, edge);
            edgeData[idx + 1] = 255 - Math.min(255, edge);
            edgeData[idx + 2] = 255 - Math.min(255, edge);
        }
    }
    
    // Apply intensity adjustment
    const intensityFactor = currentIntensity / 50;
    for (let i = 0; i < edgeData.length; i += 4) {
        const value = edgeData[i];
        const adjusted = 255 - ((255 - value) * intensityFactor);
        edgeData[i] = adjusted;
        edgeData[i + 1] = adjusted;
        edgeData[i + 2] = adjusted;
    }
    
    // Apply smoothness (simple box blur)
    if (currentSmoothness > 1) {
        const blurredData = new Uint8ClampedArray(edgeData);
        const radius = currentSmoothness - 1;
        
        for (let y = radius; y < height - radius; y++) {
            for (let x = radius; x < width - radius; x++) {
                let sum = 0;
                let count = 0;
                
                for (let dy = -radius; dy <= radius; dy++) {
                    for (let dx = -radius; dx <= radius; dx++) {
                        const idx = ((y + dy) * width + (x + dx)) * 4;
                        sum += edgeData[idx];
                        count++;
                    }
                }
                
                const avg = sum / count;
                const idx = (y * width + x) * 4;
                blurredData[idx] = avg;
                blurredData[idx + 1] = avg;
                blurredData[idx + 2] = avg;
            }
        }
        
        imageData.data.set(blurredData);
    } else {
        imageData.data.set(edgeData);
    }
    
    // Put processed image data back
    ctx.putImageData(imageData, 0, 0);
}

/**
 * Download the sketch as PNG
 */
function downloadSketch() {
    const canvas = document.getElementById('sketchCanvas');
    const link = document.createElement('a');
    const timestamp = new Date().getTime();
    
    link.download = `sketch-${timestamp}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
}

/**
 * Reset the converter to initial state
 */
function resetConverter() {
    originalImage = null;
    currentIntensity = 50;
    currentSmoothness = 3;
    
    document.getElementById('uploadArea').style.display = 'block';
    document.getElementById('converterWorkspace').style.display = 'none';
    document.getElementById('imageInput').value = '';
    document.getElementById('intensitySlider').value = 50;
    document.getElementById('smoothnessSlider').value = 3;
    document.getElementById('intensityValue').textContent = 50;
    document.getElementById('smoothnessValue').textContent = 3;
}

// =========================================
// FADE-IN ANIMATION ON SCROLL
// =========================================

/**
 * Initialize intersection observer for fade-in animations
 */
function initializeScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe all fade-in elements
    document.querySelectorAll('.fade-in').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        observer.observe(el);
    });
}

// =========================================
// SMOOTH SCROLL FOR ANCHOR LINKS
// =========================================

/**
 * Initialize smooth scrolling for anchor links
 */
function initializeSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// =========================================
// INITIALIZATION
// =========================================

/**
 * Initialize all functionality when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', () => {
    // Theme management
    initializeTheme();
    
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    // Mobile menu
    const mobileToggle = document.getElementById('mobileToggle');
    if (mobileToggle) {
        mobileToggle.addEventListener('click', toggleMobileMenu);
    }
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        const navMenu = document.getElementById('navMenu');
        const mobileToggle = document.getElementById('mobileToggle');
        
        if (navMenu && mobileToggle && 
            !navMenu.contains(e.target) && 
            !mobileToggle.contains(e.target) &&
            navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            mobileToggle.classList.remove('active');
        }
    });
    
    // FAQ accordion
    initializeFAQ();
    
    // Contact form validation
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', validateContactForm);
    }
    
    // Newsletter forms
    document.querySelectorAll('.newsletter-form').forEach(form => {
        form.addEventListener('submit', handleNewsletterSubmit);
    });
    
    // Photo converter
    initializeConverter();
    
    // Scroll animations
    initializeScrollAnimations();
    
    // Smooth scroll
    initializeSmoothScroll();
});

// =========================================
// UTILITY FUNCTIONS
// =========================================

/**
 * Debounce function to limit function calls
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Handle window resize events
 */
window.addEventListener('resize', debounce(() => {
    // Close mobile menu on desktop
    if (window.innerWidth > 768) {
        const navMenu = document.getElementById('navMenu');
        const mobileToggle = document.getElementById('mobileToggle');
        
        if (navMenu && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            mobileToggle.classList.remove('active');
        }
    }
}, 250));
