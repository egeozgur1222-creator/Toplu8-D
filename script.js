if (pinScreen) pinScreen.classList.add('active');
        }, 1200);
    }, CONFIG.REDUCED_MOTION ? 100 : 50);
}

// ====================================================
// 1. PIN / PASSWORD SETTINGS
// ====================================================
const PINS = {
    student: "1234",
    teacher: "9876",
    fun: "5555"
};

const DEFAULT_AVATAR = "https://via.placeholder.com/100/9333ea/ffffff?text=8/D";

let currentRole = "student";
let enteredPin = "";
let wrongAttempts = 0;
let isLocked = false;

window.addEventListener("DOMContentLoaded", () => {
    renderStudentAvailability();
    renderAdminAvailability();
    renderUserAccountsManagement();
});

// ====================================================
// 2. PIN AUTHENTICATION SYSTEM
// ====================================================
function initPINSystem() {
    const PINS = CONFIG.PINS;
    const errorMessage = document.getElementById("error-message");
    
    function pressKey(key) {
        if (State.isLocked) return;
        
        State.enteredPin += key;
        
        const pinDisplay = document.querySelector(".pin-display");
        const dots = pinDisplay ? pinDisplay.querySelectorAll(".dot") : [];
        
        const displayLength = Math.min(State.enteredPin.length, dots.length);
        dots.forEach((dot, index) => {
            dot.classList.toggle("active", index < displayLength);
        });
        
        if (State.enteredPin.length === 4) {
            checkPIN(State.enteredPin);
        }
    }
    
    function clearPin() {
        State.enteredPin = "";
        const pinDisplay = document.querySelector(".pin-display");
        const dots = pinDisplay ? pinDisplay.querySelectorAll(".dot") : [];
        dots.forEach(dot => dot.classList.remove("active"));
        if (errorMessage) errorMessage.textContent = "";
    }
    
    function checkPIN(enteredPin) {
        const correctPin = PINS[State.currentRole];
        
        if (enteredPin === correctPin) {
            State.wrongAttempts = 0;
            State.currentUser = {
                role: State.currentRole,
                loggedInAt: new Date().toISOString()
            };
            localStorage.setItem("8d_current_user", JSON.stringify(State.currentUser));
            
            const pinScreen = document.getElementById("pin-screen");
            const introScreen = document.getElementById("welcome-intro-screen");
            if (pinScreen) pinScreen.classList.remove("active");
            setTimeout(() => { pinScreen.style.display = "none"; }, 600);
            if (introScreen) introScreen.style.display = "none";
            
            if (State.currentRole === "teacher") {
                setTimeout(initTeacherPortal, 500);
            } else {
                setTimeout(renderStudentView, 500);
            }
        } else {
            State.wrongAttempts++;
            if (errorMessage) {
                errorMessage.textContent = "YANLIŞ PIN! KALAN DENEME: " + (3 - State.wrongAttempts);
                errorMessage.style.animation = "shake 0.4s ease";
            }
            
            if (dots.length > 0) {
                dots.forEach(dot => dot.classList.remove("active"));
                if (dots.length > 0) dots[0].classList.add("active");
            }
            
            State.enteredPin = "";
            
            if (State.wrongAttempts >= 3) {
                State.isLocked = true;
                if (errorMessage) {
                    errorMessage.textContent = "HESAP KILITLI! yönetici ile iletişime geçin.";
                    errorMessage.style.animation = "none";
                }
                setTimeout(() => { State.isLocked = false; State.wrongAttempts = 0; }, 3000);
            }
        }
    }
    
    const keypad = document.querySelector(".keypad");
    if (keypad) {
        const buttons = keypad.querySelectorAll("button");
        buttons.forEach(btn => {
            btn.addEventListener("click", () => {
                const key = btn.getAttribute("onclick");
                if (key && key.includes("pressKey")) {
                    const match = key.match(pressKey\(["']?([^"']+)["']?\)\)?);
                    if (match) {
                        pressKey(match[1]);
                    }
                } else if (btn.classList.contains("clear-btn")) {
                    clearPin();
                } else if (btn.classList.contains("submit")) {
                    checkPIN(State.enteredPin);
                }
            });
        });
    }
}
