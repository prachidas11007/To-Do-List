// Confetti celebration system

export function triggerConfetti() {
    const confettiContainer = document.createElement('div');
    confettiContainer.id = 'confetti-container';
    confettiContainer.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        z-index: 9999;
        overflow: hidden;
    `;
    document.body.appendChild(confettiContainer);

    // Generate confetti particles
    const colors = ['#FFB5C2', '#90AFC5', '#A2D9A2', '#D1D1F5', '#F4E06D', '#FF9E99'];
    const particleCount = 50;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'confetti-particle';
        particle.style.cssText = `
            position: absolute;
            width: ${Math.random() * 10 + 5}px;
            height: ${Math.random() * 10 + 5}px;
            background-color: ${colors[Math.floor(Math.random() * colors.length)]};
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: -20px;
            animation: confettiFall ${Math.random() * 3 + 2}s ease-out forwards;
            animation-delay: ${Math.random() * 0.5}s;
            opacity: ${Math.random() * 0.5 + 0.5};
        `;
        confettiContainer.appendChild(particle);
    }

    // Auto-remove after animation
    setTimeout(() => {
        confettiContainer.remove();
    }, 5000);
}

// Add confetti animation to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes confettiFall {
        0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
