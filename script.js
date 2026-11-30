document.addEventListener('DOMContentLoaded', () => {
    const slides = document.querySelectorAll('.slide');
    const progressBar = document.getElementById('progressBar');
    const slideCounter = document.getElementById('slideCounter');
    const prevSlideBtn = document.getElementById('prevSlideBtn');
    const nextSlideBtn = document.getElementById('nextSlideBtn');
    let currentSlideIndex = 0;
    const totalSlides = slides.length;
    const animationTimeouts = new Map();

    // Kiểm tra thiết bị có hỗ trợ cảm ứng (đồng bộ với media query (hover: none) and (pointer: coarse))
    const touchMediaQuery = window.matchMedia('(hover: none) and (pointer: coarse)');

    function isTouchDevice() {
        return touchMediaQuery.matches || navigator.maxTouchPoints > 0;
    }

    // Hàm kích hoạt hiệu ứng Fly In tuần tự khi vào Slide
    function playSlideAnimations(slideElement) {
        if (!slideElement) return;
        const existingTimers = animationTimeouts.get(slideElement) || [];
        existingTimers.forEach((timerId) => clearTimeout(timerId));

        const timers = [];
        const flyInElements = slideElement.querySelectorAll('.fly-in');
        flyInElements.forEach((el, index) => {
            const timerId = setTimeout(() => {
                el.classList.add('animate-in');
            }, index * 110);
            timers.push(timerId);
        });
        animationTimeouts.set(slideElement, timers);
    }

    // Hàm đảo ngược hiệu ứng (thu hồi trạng thái) khi rời sang Slide khác
    function reverseSlideAnimations(slideElement) {
        if (!slideElement) return;
        const existingTimers = animationTimeouts.get(slideElement) || [];
        existingTimers.forEach((timerId) => clearTimeout(timerId));
        animationTimeouts.delete(slideElement);

        const flyInElements = slideElement.querySelectorAll('.fly-in');
        flyInElements.forEach((el) => {
            el.classList.remove('animate-in');
        });
    }

    // Cập nhật giao diện thanh tiến trình, số trang và trạng thái nút cảm ứng
    function updateUI(index) {
        const progressPercent = ((index + 1) / totalSlides) * 100;
        progressBar.style.width = `${progressPercent}%`;
        const currentFormatted = String(index + 1).padStart(2, '0');
        const totalFormatted = String(totalSlides).padStart(2, '0');
        slideCounter.textContent = `${currentFormatted} / ${totalFormatted}`;

        if (prevSlideBtn) {
            prevSlideBtn.disabled = index <= 0;
        }
        if (nextSlideBtn) {
            nextSlideBtn.disabled = index >= totalSlides - 1;
        }
    }

    // Hàm chuyển đổi Slide
    function goToSlide(targetIndex) {
        if (targetIndex < 0 || targetIndex >= totalSlides || targetIndex === currentSlideIndex) {
            return;
        }

        const previousSlide = slides[currentSlideIndex];
        const nextSlide = slides[targetIndex];

        // 1. Đảo ngược hiệu ứng của Slide cũ ngay khi chuyển đi
        reverseSlideAnimations(previousSlide);
        previousSlide.classList.remove('active');

        // 2. Hiển thị Slide mới và tự động chạy hiệu ứng Fly In
        currentSlideIndex = targetIndex;
        nextSlide.classList.add('active');
        nextSlide.scrollTop = 0;
        updateUI(currentSlideIndex);

        // Kích hoạt tự động hiệu ứng đối tượng trên Slide mới
        requestAnimationFrame(() => {
            playSlideAnimations(nextSlide);
        });
    }

    // Gắn sự kiện cho nút chuyển slide dành cho thiết bị cảm ứng
    if (prevSlideBtn) {
        prevSlideBtn.addEventListener('click', () => {
            if (!isTouchDevice()) return;
            goToSlide(currentSlideIndex - 1);
        });
    }

    if (nextSlideBtn) {
        nextSlideBtn.addEventListener('click', () => {
            if (!isTouchDevice()) return;
            goToSlide(currentSlideIndex + 1);
        });
    }

    // Lắng nghe sự kiện bàn phím theo yêu cầu:
    // - Mũi tên xuống (ArrowDown) -> Đến Slide sau
    // - Mũi tên lên (ArrowUp) -> Đến Slide trước
    document.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            goToSlide(currentSlideIndex + 1);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            goToSlide(currentSlideIndex - 1);
        }
    });

    // Khởi chạy hiệu ứng tự động cho Slide đầu tiên ngay khi tải trang
    updateUI(0);
    setTimeout(() => {
        playSlideAnimations(slides[0]);
    }, 150);
});
