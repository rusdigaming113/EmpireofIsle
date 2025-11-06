// Tunggu hingga seluruh konten HTML dimuat
document.addEventListener('DOMContentLoaded', () => {

    // --- 1. DEFINISI DATA GAME ---

    const player = {
        hp: 100,
        maxHp: 100,
        mana: 50,
        maxMana: 50,
        stamina: 50,
        maxStamina: 50,
    };

    const enemy = {
        name: "Goblin",
        hp: 80,
        maxHp: 80,
        mana: 30,
        maxMana: 30,
        stamina: 40,
        maxStamina: 40,
        img: "img/Goblin_idle.gif" // Pastikan ini sama dengan di HTML
    };

    let isPlayerTurn = true;
    let isGameOver = false;

    // --- 2. REFERENSI ELEMEN DOM ---

    // Player UI
    const playerHpBar = document.getElementById('player-hp-bar');
    const playerHpText = document.getElementById('player-hp-text');
    const playerManaBar = document.getElementById('player-mana-bar');
    const playerManaText = document.getElementById('player-mana-text');
    const playerStaminaBar = document.getElementById('player-stamina-bar');
    const playerStaminaText = document.getElementById('player-stamina-text');

    // Enemy UI
    const enemyName = document.getElementById('enemy-name');
    const enemyImage = document.getElementById('enemy-image');
    const enemyHpBar = document.getElementById('enemy-hp-bar');
    const enemyHpText = document.getElementById('enemy-hp-text');
    const enemyManaBar = document.getElementById('enemy-mana-bar');
    const enemyManaText = document.getElementById('enemy-mana-text');
    const enemyStaminaBar = document.getElementById('enemy-stamina-bar');
    const enemyStaminaText = document.getElementById('enemy-stamina-text');

    // Kontrol & Log
    const gameLog = document.getElementById('game-log');
    const attackBtn = document.getElementById('attack-btn');
    const magicBtn = document.getElementById('magic-btn');
    const restBtn = document.getElementById('rest-btn');
    const actionButtons = [attackBtn, magicBtn, restBtn];

    // --- 3. FUNGSI UTAMA GAME ---

    /**
     * Memperbarui semua elemen UI berdasarkan data player dan enemy
     */
    function updateUI() {
        // Update Player
        playerHpBar.style.width = `${(player.hp / player.maxHp) * 100}%`;
        playerHpText.textContent = `${player.hp}/${player.maxHp}`;
        playerManaBar.style.width = `${(player.mana / player.maxMana) * 100}%`;
        playerManaText.textContent = `${player.mana}/${player.maxMana}`;
        playerStaminaBar.style.width = `${(player.stamina / player.maxStamina) * 100}%`;
        playerStaminaText.textContent = `${player.stamina}/${player.maxStamina}`;

        // Update Enemy
        enemyName.textContent = enemy.name;
        enemyImage.src = enemy.img;
        enemyHpBar.style.width = `${(enemy.hp / enemy.maxHp) * 100}%`;
        enemyHpText.textContent = `${enemy.hp}/${enemy.maxHp}`;
        enemyManaBar.style.width = `${(enemy.mana / enemy.maxMana) * 100}%`;
        enemyManaText.textContent = `${enemy.mana}/${enemy.maxMana}`;
        enemyStaminaBar.style.width = `${(enemy.stamina / enemy.maxStamina) * 100}%`;
        enemyStaminaText.textContent = `${enemy.stamina}/${enemy.maxStamina}`;
    }

    /**
     * Menambahkan pesan baru ke log game
     * @param {string} message - Pesan yang akan ditampilkan
     */
    function logMessage(message) {
        const p = document.createElement('p');
        p.textContent = message;
        gameLog.appendChild(p);
        // Otomatis scroll ke bawah
        gameLog.scrollTop = gameLog.scrollHeight;
    }

    /**
     * Mengatur apakah tombol aksi bisa diklik atau tidak
     * @param {boolean} disabled - true untuk menonaktifkan, false untuk mengaktifkan
     */
    function toggleActionButtons(disabled) {
        actionButtons.forEach(button => {
            button.disabled = disabled;
        });
    }

    /**
     * Memeriksa kondisi menang/kalah
     */
    function checkGameOver() {
        if (enemy.hp <= 0) {
            enemy.hp = 0; // Pastikan tidak negatif
            logMessage(`Anda mengalahkan ${enemy.name}! Anda Menang!`);
            isGameOver = true;
            toggleActionButtons(true);
        } else if (player.hp <= 0) {
            player.hp = 0; // Pastikan tidak negatif
            logMessage('Anda telah dikalahkan. Game Over.');
            isGameOver = true;
            toggleActionButtons(true);
        }
        updateUI(); // Selalu update UI setelah cek
        return isGameOver;
    }

    /**
     * Logika untuk giliran musuh (AI Sederhana)
     */
    function enemyTurn() {
        if (isGameOver) return;

        logMessage(`${enemy.name} sedang bersiap...`);
        toggleActionButtons(true); // Matikan tombol player saat giliran musuh

        // Tambahkan delay agar terasa seperti giliran
        setTimeout(() => {
            let actionText = "";

            // AI Sederhana: 50% serang, 50% sihir (jika mana cukup)
            const choice = Math.random();
            const attackCost = 8;
            const magicCost = 12;

            if (choice > 0.5 && enemy.mana >= magicCost) {
                // Musuh pakai sihir
                const damage = Math.floor(Math.random() * 10) + 10; // 10-19 damage
                player.hp -= damage;
                enemy.mana -= magicCost;
                actionText = `${enemy.name} menggunakan sihir dan memberi ${damage} damage!`;
            } else if (enemy.stamina >= attackCost) {
                // Musuh menyerang
                const damage = Math.floor(Math.random() * 5) + 5; // 5-9 damage
                player.hp -= damage;
                enemy.stamina -= attackCost;
                actionText = `${enemy.name} menyerang dan memberi ${damage} damage!`;
            } else {
                // Musuh istirahat jika tidak punya stamina/mana
                enemy.stamina += 15;
                enemy.mana += 10;
                if (enemy.stamina > enemy.maxStamina) enemy.stamina = enemy.maxStamina;
                if (enemy.mana > enemy.maxMana) enemy.mana = enemy.maxMana;
                actionText = `${enemy.name} beristirahat untuk memulihkan diri.`;
            }

            logMessage(actionText);
            
            if (!checkGameOver()) {
                // Kembalikan giliran ke player
                isPlayerTurn = true;
                toggleActionButtons(false);
                logMessage("Giliran Anda!");
            }
        }, 2000); // Delay 2 detik
    }

    // --- 4. EVENT LISTENERS (Aksi Player) ---

    attackBtn.addEventListener('click', () => {
        if (!isPlayerTurn || isGameOver) return;

        const staminaCost = 10;
        if (player.stamina >= staminaCost) {
            const damage = Math.floor(Math.random() * 8) + 8; // 8-15 damage
            enemy.hp -= damage;
            player.stamina -= staminaCost;

            logMessage(`Anda menyerang ${enemy.name} dan memberi ${damage} damage.`);
            
            if (!checkGameOver()) {
                isPlayerTurn = false;
                enemyTurn();
            }
        } else {
            logMessage("Stamina tidak cukup untuk menyerang!");
        }
    });

    magicBtn.addEventListener('click', () => {
        if (!isPlayerTurn || isGameOver) return;

        const manaCost = 15;
        if (player.mana >= manaCost) {
            const damage = Math.floor(Math.random() * 12) + 12; // 12-23 damage
            enemy.hp -= damage;
            player.mana -= manaCost;

            logMessage(`Anda menggunakan sihir ke ${enemy.name} dan memberi ${damage} damage.`);
            
            if (!checkGameOver()) {
                isPlayerTurn = false;
                enemyTurn();
            }
        } else {
            logMessage("Mana tidak cukup untuk sihir!");
        }
    });

    restBtn.addEventListener('click', () => {
        if (!isPlayerTurn || isGameOver) return;

        const staminaRegen = 20;
        const manaRegen = 10;

        player.stamina += staminaRegen;
        player.mana += manaRegen;

        // Pastikan tidak melebihi maks
        if (player.stamina > player.maxStamina) player.stamina = player.maxStamina;
        if (player.mana > player.maxMana) player.mana = player.maxMana;

        logMessage(`Anda beristirahat, memulihkan ${staminaRegen} stamina dan ${manaRegen} mana.`);
        
        if (!checkGameOver()) {
            isPlayerTurn = false;
            enemyTurn(); // Musuh tetap menyerang saat kita istirahat
        }
    });


    // --- 5. INISIALISASI GAME ---
    logMessage(`Seekor ${enemy.name} muncul!`);
    updateUI(); // Panggil sekali di awal untuk mengatur UI
});