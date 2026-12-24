// js/pwa.js
// Registers the service worker and offers updates without interrupting reading.

document.addEventListener('DOMContentLoaded', () => {
    if (!('serviceWorker' in navigator)) return;

    const updateBar = document.getElementById('update-bar');
    const updateBtn = document.getElementById('update-btn');
    let waitingWorker = null;
    let updateRequested = false;

    const offerUpdate = (worker) => {
        waitingWorker = worker;
        updateBar.classList.remove('hidden');
    };

    navigator.serviceWorker.register('./sw.js').then((registration) => {
        // An update finished downloading on an earlier visit
        if (registration.waiting && navigator.serviceWorker.controller) offerUpdate(registration.waiting);

        registration.addEventListener('updatefound', () => {
            const worker = registration.installing;
            worker.addEventListener('statechange', () => {
                // No controller means this is the first install, not an update
                if (worker.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(worker);
            });
        });

        // An installed app can stay open for days, so also check when it is reopened
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') registration.update().catch(() => {});
        });
    }).catch((error) => console.error('Service Worker Registration Failed!', error));

    updateBtn.addEventListener('click', () => {
        updateRequested = true;
        waitingWorker.postMessage('SKIP_WAITING');
    });

    // Reload only when the reader asked for the update
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (updateRequested) {
            updateRequested = false;
            window.location.reload();
        }
    });
});
