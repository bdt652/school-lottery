// ===========================================
// QUAY SỐ TRÚNG THƯỞNG - VIỆT NAM LOTTERY LOGIC
// ===========================================

// DOM Elements
const startButton = document.getElementById('start-button');
const prizeTierSelect = document.getElementById('prize-tier');
const slots = [
    document.getElementById('slot-1'),
    document.getElementById('slot-2'),
    document.getElementById('slot-3'),
    document.getElementById('slot-4')
];

// Game State
let isSpinning = false;
let stoppedSlots = [false, false, false, false];
let currentPrizeTier = 'special';
let currentWinner = null;
let animations = [];
let hasShownLoseMessage = false; // Flag để chỉ hiển thị thông báo thua 1 lần

// Function to generate a single random winning number for the current tier
function generateRandomWinner(tier) {
    // Generate a random 4-digit number (0000-9999) with optional configured range
    let start = 0;
    let end = 9999;

    try {
        const saved = localStorage.getItem('randomRange');
        if (saved) {
            const parsed = JSON.parse(saved);
            const startStr = typeof parsed.start === 'string' ? parsed.start : '0000';
            const endStr = typeof parsed.end === 'string' ? parsed.end : '9999';

            if (/^[0-9]{4}$/.test(startStr) && /^[0-9]{4}$/.test(endStr)) {
                start = parseInt(startStr, 10);
                end = parseInt(endStr, 10);
            }
        }
    } catch {
        // ignore invalid storage
    }

    if (start > end) {
        const tmp = start;
        start = end;
        end = tmp;
    }

    const winnerNum = start + Math.floor(Math.random() * (end - start + 1));
    const winner = winnerNum.toString().padStart(4, '0');
    console.log(`🎲 Đã random số trúng thưởng ${winner} (range ${start.toString().padStart(4, '0')}→${end.toString().padStart(4, '0')}) cho giải ${tier}`);
    return winner;
}

// Function to update prize numbers in DOM
function updatePrizeNumbersInDOM() {
    const specialContainer = document.getElementById('special-numbers');
    if (specialContainer) {
        const specialWon = wonNumbers.special;
        specialContainer.innerHTML = specialWon.length
            ? specialWon.map(num => `<span class="number won">${num}</span>`).join('')
            : '<span class="number">—</span>';
    }

    const firstContainer = document.getElementById('first-numbers');
    if (firstContainer) {
        const firstWon = wonNumbers['1st'];
        firstContainer.innerHTML = firstWon.length
            ? firstWon.map(num => `<span class="number won">${num}</span>`).join('')
            : '<span class="number">—</span>';
    }

    const secondContainer = document.getElementById('second-numbers');
    if (secondContainer) {
        const secondWon = wonNumbers['2nd'];
        secondContainer.innerHTML = secondWon.length
            ? secondWon.map(num => `<span class="number won">${num}</span>`).join('')
            : '<span class="number">—</span>';
    }

    const thirdContainer = document.getElementById('third-numbers');
    if (thirdContainer) {
        const thirdWon = wonNumbers['3rd'];
        thirdContainer.innerHTML = thirdWon.length
            ? thirdWon.map(num => `<span class="number won">${num}</span>`).join('')
            : '<span class="number">—</span>';
    }
}

// Function to regenerate prizes (deprecated - now just resets)
function regeneratePrizes() {
    resetPrizeList();
    console.log('🔄 Đã reset hiển thị danh sách trúng thưởng');
}

// Function to reset all data
function resetAllData() {
    clearOldPrizesData();
    wonNumbers = { special: [], '1st': [], '2nd': [], '3rd': [] };
    saveWonNumbersToStorage();
    resetPrizeList();
    console.log('🔄 Đã reset toàn bộ dữ liệu');
}

// Function to clear only won numbers
function clearWonNumbers() {
    wonNumbers = { special: [], '1st': [], '2nd': [], '3rd': [] };
    saveWonNumbersToStorage();
    updatePrizeNumbersInDOM();
    console.log('🧹 Đã xóa danh sách số đã trúng thưởng');
}

// Function to restore reveal state on page load
function restoreRevealState() {
    const { revealed, tier } = loadRevealState();

    if (revealed) {
        if (tier) {
            currentPrizeTier = tier;
            prizeTierSelect.value = tier;
        }
        revealPrizeList();
    } else {
        // Mặc định: luôn hiện full danh sách các giải (kể cả khi chưa có số trúng)
        revealPrizeList();
    }
}

// Function to reveal all prizes that have won numbers
function revealAllWonPrizes() {
    // First update the DOM with current won numbers
    updatePrizeNumbersInDOM();

    const prizeList = document.getElementById('prize-list');
    const revealMessage = document.getElementById('reveal-message');

    // Hide reveal message
    if (revealMessage) {
        revealMessage.style.display = 'none';
    }

    // Show prize list
    if (prizeList) {
        prizeList.classList.remove('hidden');

        // Show all prize items that have won numbers
        Object.keys(wonNumbers).forEach(tier => {
            if (wonNumbers[tier].length > 0) {
                const prizeElement = document.getElementById(`${tier}-prize`);
                if (prizeElement) {
                    prizeElement.classList.remove('hidden');
                    prizeElement.classList.add('visible');
                }
            }
        });
    }
}

// Function to clear old prizes data from localStorage (cleanup)
function clearOldPrizesData() {
    try {
        localStorage.removeItem('lotteryPrizes');
        console.log('🧹 Đã dọn dẹp dữ liệu prizes cũ');
    } catch (error) {
        console.warn('Không thể xóa localStorage:', error);
    }
}

// Function to save reveal state
function saveRevealState() {
    try {
        localStorage.setItem('prizeRevealed', 'true');
        localStorage.setItem('revealedTier', currentPrizeTier);
    } catch (error) {
        console.warn('Không thể lưu trạng thái reveal:', error);
    }
}

// Function to load reveal state
function loadRevealState() {
    try {
        const revealed = localStorage.getItem('prizeRevealed');
        const revealedTier = localStorage.getItem('revealedTier');
        return { revealed: revealed === 'true', tier: revealedTier };
    } catch (error) {
        return { revealed: false, tier: null };
    }
}

// No longer need prizes array - each spin generates its own winner

// Object to store won numbers
let wonNumbers = {
    special: [],
    '1st': [],
    '2nd': [],
    '3rd': []
};

// Function to save won numbers to localStorage
function saveWonNumbersToStorage() {
    try {
        localStorage.setItem('wonNumbers', JSON.stringify(wonNumbers));
        console.log('💾 Đã lưu số trúng thưởng vào localStorage');
    } catch (error) {
        console.warn('Không thể lưu won numbers vào localStorage:', error);
    }
}

// Function to load won numbers from localStorage
function loadWonNumbersFromStorage() {
    try {
        const savedWonNumbers = localStorage.getItem('wonNumbers');
        if (savedWonNumbers) {
            wonNumbers = JSON.parse(savedWonNumbers);
            console.log('📂 Đã tải số trúng thưởng từ localStorage:', wonNumbers);
        }
    } catch (error) {
        console.warn('Không thể tải won numbers từ localStorage:', error);
        wonNumbers = { special: [], '1st': [], '2nd': [], '3rd': [] };
    }
}

// Load won numbers on startup
loadWonNumbersFromStorage();

// Update DOM with loaded won numbers
updatePrizeNumbersInDOM();

// Sound placeholders (replace with actual sound files)
const spinSound = () => {
    // Placeholder for spin sound
    // const audio = new Audio('path/to/spin-sound.mp3');
    // audio.play();
    console.log('🎰 Tiếng quay số đang phát...');
};

const stopSound = () => {
    // Placeholder for stop sound
    // const audio = new Audio('path/to/stop-sound.mp3');
    // audio.play();
    console.log('🛑 Tiếng dừng số đang phát...');
};

const winSound = () => {
    // Placeholder for win sound
    // const audio = new Audio('path/to/win-sound.mp3');
    // audio.play();
    console.log('🎉 Tiếng thắng cuộc đang phát...');
};

// Initialize slots with duplicate numbers for smooth infinite scroll
function initializeSlots() {
    slots.forEach(slot => {
        const numbersContainer = slot.querySelector('.slot-numbers');
        // Duplicate the numbers for seamless looping (quay sổ số style)
        for (let i = 0; i < 15; i++) {
            const numberDiv = document.createElement('div');
            numberDiv.className = 'slot-number';
            numberDiv.textContent = i % 10; // 0-9 repeating
            numbersContainer.appendChild(numberDiv);
        }
    });
}

// Select random winner from current prize tier
function selectWinner() {
    // Generate a random winner for this spin
    currentWinner = generateRandomWinner(currentPrizeTier);
    console.log(`🎯 Số trúng thưởng được random: ${currentWinner} cho giải ${currentPrizeTier}`);
    return currentWinner;
}

// Start spinning animation for all slots
function startSpinning() {
    if (isSpinning) return;

    isSpinning = true;
    stoppedSlots = [false, false, false, false];
    currentWinner = selectWinner();
    spinSound();

    // Update UI
    startButton.disabled = true;
    startButton.textContent = 'ĐANG QUAY...';
    document.querySelector('.lottery-machine').classList.add('spinning');
    slots.forEach(slot => {
        slot.classList.remove('locked', 'special');
        slot.classList.add('spinning');
    });

    // Start GSAP animations for each slot (Vietnam lottery style - faster spinning)
    slots.forEach((slot, index) => {
        const numbersContainer = slot.querySelector('.slot-numbers');

        // Kill any existing animations
        if (animations[index]) {
            animations[index].kill();
        }

        // Create infinite scrolling animation with Vietnam lottery speed
        animations[index] = gsap.to(numbersContainer, {
            y: '-2700px', // Scroll up (15 numbers * 180px height)
            duration: 0.08, // Very fast for lottery spinning effect
            ease: 'none',
            modifiers: {
                y: gsap.utils.unitize(y => parseFloat(y) % 2700) // Infinite loop
            },
            repeat: -1
        });
    });
}

// Stop a specific slot with bounce animation (Vietnam lottery style)
function stopSlot(slotIndex) {
    if (!isSpinning || stoppedSlots[slotIndex]) return;

    stoppedSlots[slotIndex] = true;
    const slot = slots[slotIndex];
    const numbersContainer = slot.querySelector('.slot-numbers');
    const targetDigit = currentWinner[slotIndex];

    stopSound();

    // Calculate the target position (Vietnam lottery style - more dramatic stop)
    // Mỗi số cao 180px, cần dừng đúng vị trí để số targetDigit hiển thị ở center
    const targetY = -parseInt(targetDigit) * 180; // Đơn giản hóa: chỉ cần nhân với chiều cao


    // Kill the spinning animation
    if (animations[slotIndex]) {
        animations[slotIndex].kill();
    }

    // Add bounce animation to stop (stronger for lottery feel)
    gsap.to(numbersContainer, {
        y: targetY,
        duration: 1.2,
        ease: 'back.out(2.5)', // Stronger bounce for dramatic effect
        onComplete: () => {
            slot.classList.remove('spinning');
            slot.classList.add('stopped', 'locked');

            // Check if this is the last slot to stop
            checkForWin();
        }
    });

    // Add winner celebration class temporarily
    slot.classList.add('winner-celebration');
    setTimeout(() => {
        slot.classList.remove('winner-celebration');
    }, 600);
}

// Check if all slots are stopped and determine win
function checkForWin() {
    const allStopped = stoppedSlots.every(stopped => stopped);

    if (allStopped) {
        isSpinning = false;
        startButton.disabled = false;
        startButton.textContent = 'BẮT ĐẦU QUAY';
        document.querySelector('.lottery-machine').classList.remove('spinning');

        // Get the final number - cách đơn giản: lấy số đầu tiên visible trong mỗi slot
        const finalNumber = slots.map((slot, slotIndex) => {
            const numbersContainer = slot.querySelector('.slot-numbers');
            const transform = numbersContainer.style.transform || 'translateY(0px)';

            // Lấy giá trị translateY - hỗ trợ cả translateY() và translate()
            let translateY = 0;

            // Thử match translateY(y) trước
            let translateYMatch = transform.match(/translateY\(([^)]+)px\)/);
            if (translateYMatch) {
                translateY = parseFloat(translateYMatch[1]);
            } else {
                // Nếu không có, thử match translate(x, y)
                translateYMatch = transform.match(/translate\([^,]+,\s*([^)]+)px\)/);
                if (translateYMatch) {
                    translateY = parseFloat(translateYMatch[1]);
                }
            }

            // Tính toán index của số hiển thị
            // Mỗi số cao 180px, và chúng ta cần tìm số nào ở vị trí y ≈ 0 (đỉnh của slot)
            const absoluteY = Math.abs(translateY);
            const visibleIndex = Math.round(absoluteY / 180) % 10; // 10 số 0-9

            const visibleNumber = visibleIndex.toString();


            return visibleNumber;
        }).join('');


        // Check if it's a winner - compare with the randomly generated winner for this spin
        const isWinner = finalNumber === currentWinner;

        if (isWinner) {
            // WINNER! Trigger celebration
            winSound();
            hasShownLoseMessage = false; // Reset flag khi thắng cuộc

            // Add won number to the list FIRST
            if (!wonNumbers[currentPrizeTier].includes(finalNumber)) {
                wonNumbers[currentPrizeTier].push(finalNumber);
                saveWonNumbersToStorage();
                console.log(`🎉 Đã thêm số ${finalNumber} vào danh sách trúng thưởng ${currentPrizeTier}`);
            }

            // Reveal prize list when spinning is complete (after updating wonNumbers)
            revealPrizeList();

            // Add winner animation to container
            document.querySelector('.container').classList.add('winner');
            setTimeout(() => {
                document.querySelector('.container').classList.remove('winner');
            }, 2000);

            // Special styling for special prize
            if (currentPrizeTier === 'special') {
                slots.forEach(slot => slot.classList.add('special'));
            }

            // Canvas confetti explosion with Vietnamese lottery colors
            confetti({
                particleCount: 150,
                spread: 60,
                origin: { y: 0.7 },
                colors: ['#dc2626', '#fbbf24', '#16a34a', '#1e3a8a', '#ffffff']
            });

            // SweetAlert2 congratulations modal
            setTimeout(() => {
                try {
                    if (typeof Swal !== 'undefined') {
                        Swal.fire({
                            title: '🎉 CHÚC MỪNG! 🎉',
                            html: `
                                <div style="font-family: 'Times New Roman', Arial, sans-serif; color: #1e3a8a; font-size: 1.5rem; text-shadow: 0 0 10px rgba(30, 58, 138, 0.3);">
                                    Bạn đã trúng<br>
                                    <span style="color: #dc2626; font-size: 2rem; font-weight: bold;">${currentPrizeTier.toUpperCase().replace('ST', ' NHẤT').replace('ND', ' NHÌ').replace('RD', ' BA').replace('SPECIAL', 'ĐẶC BIỆT')}</span><br>
                                    <span style="color: #fbbf24; font-size: 2.5rem; font-weight: bold; text-shadow: 0 0 20px rgba(251, 191, 36, 0.5);">${finalNumber}</span>
                                </div>
                            `,
                            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                            color: '#1e3a8a',
                            confirmButtonColor: '#dc2626',
                            confirmButtonText: 'CẢM ƠN!',
                            showClass: {
                                popup: 'animate__animated animate__zoomIn'
                            },
                            hideClass: {
                                popup: 'animate__animated animate__zoomOut'
                            },
                            customClass: {
                                title: 'vietnam-lottery-title',
                                htmlContainer: 'vietnam-lottery-text'
                            }
                        });
                    } else {
                        // Fallback if Swal not available
                        alert(`🎉 CHÚC MỪNG! 🎉\n\nBạn đã trúng ${currentPrizeTier.toUpperCase().replace('ST', ' NHẤT').replace('ND', ' NHÌ').replace('RD', ' BA').replace('SPECIAL', 'ĐẶC BIỆT')}\n\nSố trúng: ${finalNumber}`);
                    }
                } catch (error) {
                    console.error('Modal error:', error);
                    alert(`🎉 CHÚC MỪNG! 🎉\n\nBạn đã trúng ${currentPrizeTier.toUpperCase().replace('ST', ' NHẤT').replace('ND', ' NHÌ').replace('RD', ' BA').replace('SPECIAL', 'ĐẶC BIỆT')}\n\nSố trúng: ${finalNumber}`);
                }
            }, 1200);
        } else {
            // Not a winner - reveal prize list to show existing won numbers
            revealPrizeList();

            // Not a winner - chỉ hiển thị thông báo 1 lần
            if (!hasShownLoseMessage) {
                hasShownLoseMessage = true;

                // Không hiển thị thông báo thua (đã loại bỏ alert)
            }
        }
    }
}

// Event Listeners
startButton.addEventListener('click', startSpinning);

// Function to reset prize list display
function resetPrizeList() {
    const prizeList = document.getElementById('prize-list');
    const revealMessage = document.getElementById('reveal-message');
    const allPrizeItems = document.querySelectorAll('.prize-item');

    // Hide prize list
    if (prizeList) {
        prizeList.classList.add('hidden');
    }

    // Hide all prize items
    allPrizeItems.forEach(item => {
        item.classList.add('hidden');
        item.classList.remove('visible');
    });

    // Show reveal message
    if (revealMessage) {
        revealMessage.style.display = 'block';
    }

    // Clear reveal state
    try {
        localStorage.removeItem('prizeRevealed');
        localStorage.removeItem('revealedTier');
    } catch (error) {
        console.warn('Không thể xóa reveal state:', error);
    }
}

prizeTierSelect.addEventListener('change', (e) => {
    currentPrizeTier = e.target.value;
    hasShownLoseMessage = false; // Reset flag khi đổi giải thưởng

    // Đổi giải chỉ thay đổi nội dung hiển thị, không được reset/ẩn toàn bộ UI.
    // Nếu có số trúng ở giải đó thì hiển thị danh sách; nếu không có thì giữ nguyên giao diện hiện tại.
    if (wonNumbers[currentPrizeTier] && wonNumbers[currentPrizeTier].length > 0) {
        revealPrizeList();
    }
});

document.getElementById('regenerate-btn')?.addEventListener('click', regeneratePrizes);
document.getElementById('clear-won-btn')?.addEventListener('click', clearWonNumbers);
document.getElementById('reset-btn')?.addEventListener('click', resetAllData);

// Keyboard controls for stopping slots
document.addEventListener('keydown', (e) => {
    if (!isSpinning) return;

    switch(e.key) {
        case '1':
            stopSlot(0); // Thousands position
            break;
        case '2':
            stopSlot(1); // Hundreds position
            break;
        case '3':
            stopSlot(2); // Tens position
            break;
        case '4':
            stopSlot(3); // Units position
            break;
    }
});

// Initialize the application
function init() {
    initializeSlots();
    console.log('🚀 Ứng dụng quay số trúng thưởng Việt Nam đã sẵn sàng!');
}

// Function to reveal prize list
function revealPrizeList() {
    const prizeList = document.getElementById('prize-list');
    const revealMessage = document.getElementById('reveal-message');

    // Update prize numbers in DOM before revealing
    updatePrizeNumbersInDOM();

    // Hide reveal message
    if (revealMessage) {
        revealMessage.classList.add('hidden');
    }

    // Hide random notice when list is revealed
    const randomNotice = document.querySelector('.random-notice');
    if (randomNotice) {
        randomNotice.classList.add('hidden');
    }

    // Show prize list
    if (prizeList) {
        prizeList.classList.remove('hidden');

        // Hiện full danh sách các giải (không ẩn các prize item khi đổi giải)
        const allPrizeItems = prizeList.querySelectorAll('.prize-item');
        allPrizeItems.forEach(item => {
            item.classList.remove('hidden');
            item.classList.add('visible');
        });

        // Save reveal state
        saveRevealState();
    }
}

// Start the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Clean up old prizes data on first load
    clearOldPrizesData();
    init();
    restoreRevealState();
});
