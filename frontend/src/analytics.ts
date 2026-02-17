import { ApiClient, isAuthenticated } from './api.js';

if (!isAuthenticated()) {
    window.location.href = 'login.html';
}

interface Analytics {
    categoryBreakdown: Array<{
        category: string;
        count: number;
        totalCost: number;
    }>;
    mostExpensive: {
        id: number;
        name: string;
        cost: number;
        billingCycle: string;
        category: string;
    } | null;
    monthlyTrend: Array<{
        month: string;
        cost: number;
    }>;
    yearlyProjection: number;
}

declare const Chart: any;

async function loadAnalytics() {
    const response = await ApiClient.get<Analytics>('/dashboard/analytics');

    if (response.error) {
        console.error('Failed to load analytics:', response.error);
        return;
    }

    const data = response.data!;

    // Update insights
    document.getElementById('yearlyProjection')!.textContent = `$${data.yearlyProjection.toFixed(2)}`;

    if (data.mostExpensive) {
        document.getElementById('mostExpensiveName')!.textContent = data.mostExpensive.name;
        document.getElementById('mostExpensiveCost')!.textContent = `$${data.mostExpensive.cost.toFixed(2)}`;
    } else {
        document.getElementById('mostExpensiveName')!.textContent = 'N/A';
        document.getElementById('mostExpensiveCost')!.textContent = '$0';
    }

    // Create category pie chart
    createCategoryChart(data.categoryBreakdown);

    // Create trend line chart
    createTrendChart(data.monthlyTrend);
}

function createCategoryChart(breakdown: Analytics['categoryBreakdown']) {
    const ctx = document.getElementById('categoryChart') as HTMLCanvasElement;

    const colors = [
        'rgba(99, 102, 241, 0.8)',
        'rgba(236, 72, 153, 0.8)',
        'rgba(20, 184, 166, 0.8)',
        'rgba(251, 146, 60, 0.8)',
        'rgba(168, 85, 247, 0.8)',
        'rgba(34, 197, 94, 0.8)',
    ];

    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: breakdown.map(b => b.category),
            datasets: [{
                data: breakdown.map(b => b.totalCost),
                backgroundColor: colors,
                borderColor: 'rgba(255, 255, 255, 0.1)',
                borderWidth: 2,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#cbd5e1',
                        padding: 15,
                        font: {
                            size: 12,
                            family: 'Inter'
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function (context: any) {
                            return `${context.label}: $${context.parsed.toFixed(2)}`;
                        }
                    }
                }
            }
        }
    });
}

function createTrendChart(trend: Analytics['monthlyTrend']) {
    const ctx = document.getElementById('trendChart') as HTMLCanvasElement;

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: trend.map(t => t.month),
            datasets: [{
                label: 'Monthly Cost',
                data: trend.map(t => t.cost),
                borderColor: 'rgba(99, 102, 241, 1)',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: 'rgba(99, 102, 241, 1)',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function (context: any) {
                            return `Cost: $${context.parsed.y.toFixed(2)}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#cbd5e1',
                        callback: function (value: any) {
                            return '$' + value;
                        }
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    }
                },
                x: {
                    ticks: {
                        color: '#cbd5e1'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    }
                }
            }
        }
    });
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

loadAnalytics();
