(function () {
    const achievements = {
        caline: {
            description: 'Twelve years of grace, a tribute to embrace'
        }
    };

    // Évite de traiter deux fois le même haut-fait pendant cette visite.
    const unlockedAchievements = new Set();
    const notificationSound = new Audio('./Sons/Achievement.mp3');
    let notificationTimer;

    // Précharge le son pour qu'il soit prêt au moment du déverrouillage.
    notificationSound.preload = 'auto';

    function showNotification(description) {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.setAttribute('role', 'status');
        notification.setAttribute('aria-live', 'polite');

        const trophy = document.createElement('img');
        trophy.className = 'achievement-notification-trophy';
        trophy.src = './Images/Trophee.png';
        trophy.alt = '';

        const content = document.createElement('div');
        content.className = 'achievement-notification-content';

        const title = document.createElement('p');
        title.className = 'achievement-notification-title';
        title.textContent = 'Achievement get';

        const details = document.createElement('p');
        details.className = 'achievement-notification-description';
        details.textContent = description;

        content.append(title, details);
        notification.append(trophy, content);
        document.body.appendChild(notification);
        requestAnimationFrame(() => {
            requestAnimationFrame(() => notification.classList.add('visible'));
        });

        // Remplace le minuteur précédent, puis masque et retire la notification après cinq secondes.
        window.clearTimeout(notificationTimer);
        notificationTimer = window.setTimeout(() => {
            notification.classList.remove('visible');
            window.setTimeout(() => notification.remove(), 550);
        }, 5000);
    }

    // Écoute l'événement personnalisé envoyé lorsqu'un haut-fait est obtenu.
    document.addEventListener('achievement:unlock', (event) => {
        const achievementId = event.detail && event.detail.id;
        const achievement = achievements[achievementId];
        if (!achievement || unlockedAchievements.has(achievementId)) return;

        const storageKey = `achievement:${achievementId}`;
        try {
            if (window.localStorage.getItem(storageKey) === 'true') {
                unlockedAchievements.add(achievementId);
                return;
            }
            window.localStorage.setItem(storageKey, 'true');
        } catch (error) {
            console.warn('La sauvegarde du haut-fait a échoué.', error);
        }

        // Même si le stockage est indisponible, l'obtention est traitée pour cette visite.
        unlockedAchievements.add(achievementId);
        showNotification(achievement.description);

        // Relance le son depuis le début et signale les erreurs de lecture (par exemple, si le navigateur la bloque).
        notificationSound.currentTime = 0;
        const playPromise = notificationSound.play();
        if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch((error) => {
                console.warn('La lecture du son de notification a échoué.', error);
            });
        }
    });
})();