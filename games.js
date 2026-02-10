function selectGame(gameName) {
    console.log(`Launching ${gameName}...`);
    
    // In a real app, this would link to the game page:
    // window.location.href = `games/${gameName.toLowerCase()}.html`;
    
    // For now, let's just show a visual confirmation
    alert(`Starting ${gameName}... (Feature coming soon!)`);
}

// Optional: Add a subtle parallax effect to the background
document.addEventListener('mousemove', (e) => {
    const bg = document.querySelector('.bg-decoration');
    const x = e.clientX / window.innerWidth;
    const y = e.clientY / window.innerHeight;
    
    bg.style.transform = `perspective(500px) rotateX(20deg) translate(-${x * 20}px, -${y * 20}px)`;
});