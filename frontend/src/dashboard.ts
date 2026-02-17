import { ApiClient, isAuthenticated } from './api.js';

if (!isAuthenticated()) {
    window.location.href = 'login.html';
}

interface DashboardSummary {
    totalMonthly: number;
    totalYearly: number;
    upcomingRenewals: Array<{
        id: number;
        name: string;
        renewalDate: string;
        cost: number;
        billingCycle: string;
    }>;
    expiringThisMonth: number;
    totalSubscriptions: number;
}

async function loadDashboard() {
    const response = await ApiClient.get<DashboardSummary>('/dashboard/summary');

    if (response.error) {
        console.error('Failed to load dashboard:', response.error);
        return;
    }

    const data = response.data!;

    // Animate counters
    animateValue('monthlyTotal', 0, data.totalMonthly, 1000, true);
    animateValue('yearlyTotal', 0, data.totalYearly, 1000, true);
    animateValue('upcomingCount', 0, data.upcomingRenewals.length, 800);
    animateValue('expiringCount', 0, data.expiringThisMonth, 800);

    // Display upcoming renewals
    const upcomingContainer = document.getElementById('upcomingRenewals')!;

    if (data.upcomingRenewals.length === 0) {
        upcomingContainer.innerHTML = '<p style="color: var(--text-muted);">No upcoming renewals in the next 7 days</p>';
    } else {
        upcomingContainer.innerHTML = data.upcomingRenewals.map(sub => `
            <div style="padding: 1rem; background: var(--bg-glass); border-radius: var(--radius-sm); margin-bottom: 0.75rem; border: 1px solid var(--border-color);">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <div style="font-weight: 600; margin-bottom: 0.25rem;">${sub.name}</div>
                        <div style="color: var(--text-muted); font-size: 0.875rem;">
                            Renews on ${new Date(sub.renewalDate).toLocaleDateString()}
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-weight: 700; color: var(--primary-light);">$${sub.cost.toFixed(2)}</div>
                        <div style="color: var(--text-muted); font-size: 0.875rem;">${sub.billingCycle}</div>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

function animateValue(id: string, start: number, end: number, duration: number, isCurrency: boolean = false) {
    const element = document.getElementById(id);
    if (!element) return;

    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }

        if (isCurrency) {
            element.textContent = `$${current.toFixed(2)}`;
        } else {
            element.textContent = Math.round(current).toString();
        }
    }, 16);
}

// Logout handler
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('token');
        window.location.href = 'login.html';
    });
}

loadDashboard();
