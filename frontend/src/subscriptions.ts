import { ApiClient, isAuthenticated } from './api.js';

if (!isAuthenticated()) {
    window.location.href = 'login.html';
}

interface Subscription {
    id: number;
    name: string;
    category: string;
    cost: number;
    billingCycle: string;
    startDate: string;
    renewalDate: string;
    status: string;
    notes?: string;
}

let subscriptions: Subscription[] = [];
let editingId: number | null = null;

const modal = document.getElementById('subscriptionModal')!;
const form = document.getElementById('subscriptionForm') as HTMLFormElement;
const addBtn = document.getElementById('addSubscriptionBtn')!;
const closeBtn = document.getElementById('closeModal')!;
const cancelBtn = document.getElementById('cancelBtn')!;

async function loadSubscriptions() {
    const response = await ApiClient.get<Subscription[]>('/subscriptions');

    if (response.error) {
        console.error('Failed to load subscriptions:', response.error);
        return;
    }

    subscriptions = response.data!;
    renderSubscriptions();
}

function renderSubscriptions() {
    const container = document.getElementById('subscriptionsList')!;

    if (subscriptions.length === 0) {
        container.innerHTML = '<div class="card"><p style="text-align: center; color: var(--text-muted);">No subscriptions yet. Click "Add Subscription" to get started!</p></div>';
        return;
    }

    container.innerHTML = subscriptions.map(sub => `
        <div class="subscription-item">
            <div class="subscription-header">
                <div>
                    <div class="subscription-name">${sub.name}</div>
                    <span class="subscription-category">${sub.category}</span>
                </div>
            </div>
            
            <div class="subscription-details">
                <div class="detail-item">
                    <span class="detail-label">Cost</span>
                    <span class="detail-value">$${sub.cost.toFixed(2)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Billing Cycle</span>
                    <span class="detail-value">${sub.billingCycle}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Renewal Date</span>
                    <span class="detail-value">${new Date(sub.renewalDate).toLocaleDateString()}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Status</span>
                    <span class="detail-value">${sub.status}</span>
                </div>
            </div>
            
            ${sub.notes ? `<p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1rem;">${sub.notes}</p>` : ''}
            
            <div class="subscription-actions">
                <button class="btn btn-primary btn-sm" onclick="editSubscription(${sub.id})">Edit</button>
                <button class="btn btn-secondary btn-sm" onclick="deleteSubscription(${sub.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

function openModal(subscription?: Subscription) {
    const modalTitle = document.getElementById('modalTitle')!;

    if (subscription) {
        modalTitle.textContent = 'Edit Subscription';
        editingId = subscription.id;

        (document.getElementById('subscriptionId') as HTMLInputElement).value = subscription.id.toString();
        (document.getElementById('name') as HTMLInputElement).value = subscription.name;
        (document.getElementById('category') as HTMLSelectElement).value = subscription.category;
        (document.getElementById('cost') as HTMLInputElement).value = subscription.cost.toString();
        (document.getElementById('billingCycle') as HTMLSelectElement).value = subscription.billingCycle;
        (document.getElementById('startDate') as HTMLInputElement).value = subscription.startDate.split('T')[0];
        (document.getElementById('renewalDate') as HTMLInputElement).value = subscription.renewalDate.split('T')[0];
        (document.getElementById('notes') as HTMLTextAreaElement).value = subscription.notes || '';
    } else {
        modalTitle.textContent = 'Add Subscription';
        editingId = null;
        form.reset();
    }

    modal.classList.add('show');
}

function closeModal() {
    modal.classList.remove('show');
    form.reset();
    editingId = null;
}

addBtn.addEventListener('click', () => openModal());
closeBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = {
        name: (document.getElementById('name') as HTMLInputElement).value,
        category: (document.getElementById('category') as HTMLSelectElement).value,
        cost: parseFloat((document.getElementById('cost') as HTMLInputElement).value),
        billingCycle: (document.getElementById('billingCycle') as HTMLSelectElement).value,
        startDate: (document.getElementById('startDate') as HTMLInputElement).value,
        renewalDate: (document.getElementById('renewalDate') as HTMLInputElement).value,
        notes: (document.getElementById('notes') as HTMLTextAreaElement).value,
    };

    let response;
    if (editingId) {
        response = await ApiClient.put(`/subscriptions/${editingId}`, formData);
    } else {
        response = await ApiClient.post('/subscriptions', formData);
    }

    if (response.error) {
        alert('Error: ' + response.error);
    } else {
        closeModal();
        loadSubscriptions();
    }
});

(window as any).editSubscription = (id: number) => {
    const subscription = subscriptions.find(s => s.id === id);
    if (subscription) {
        openModal(subscription);
    }
};

(window as any).deleteSubscription = async (id: number) => {
    if (!confirm('Are you sure you want to delete this subscription?')) {
        return;
    }

    const response = await ApiClient.delete(`/subscriptions/${id}`);

    if (response.error) {
        alert('Error: ' + response.error);
    } else {
        loadSubscriptions();
    }
};

// Logout handler
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('token');
        window.location.href = 'login.html';
    });
}

loadSubscriptions();
