import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { inject as service } from '@ember/service';
import { action } from '@ember/object';
import { task } from 'ember-concurrency';

const PAGE_SIZE = 8;
const STATUS_FILTERS = [
    { value: '', label: 'All statuses' },
    { value: 'created', label: 'Created' },
    { value: 'dispatched', label: 'Dispatched' },
    { value: 'started', label: 'Started' },
    { value: 'completed', label: 'Completed' },
    { value: 'failed', label: 'Failed' },
    { value: 'canceled', label: 'Canceled' },
];
const STATUS_TONES = new Map([
    ['completed', 'success'],
    ['delivered', 'success'],
    ['failed', 'danger'],
    ['canceled', 'danger'],
    ['dispatched', 'active'],
    ['started', 'active'],
    ['in_progress', 'active'],
    ['enroute', 'active'],
]);

export default class OrderWorkbenchComponent extends Component {
    @service fetch;

    @tracked orders = [];
    @tracked meta = null;
    @tracked page = 1;
    @tracked searchInput = '';
    @tracked query = '';
    @tracked status = '';
    @tracked hasError = false;

    statusFilters = STATUS_FILTERS;

    constructor() {
        super(...arguments);
        this.load.perform();
    }

    get hasFilters() {
        return Boolean(this.query || this.status);
    }

    get hasPreviousPage() {
        return this.page > 1;
    }

    get hasNextPage() {
        return this.page < this.meta?.last_page;
    }

    get hasTotal() {
        return Number.isInteger(this.meta?.total);
    }

    @task({ restartable: true }) *load() {
        this.orders = [];
        this.meta = null;
        this.hasError = false;

        const params = { page: this.page, limit: PAGE_SIZE, sort: '-created_at,-id' };
        if (this.query) params.query = this.query;
        if (this.status) params.status = this.status;

        try {
            const response = yield this.fetch.get('orders', params, { headers: { Accept: 'application/json' } });
            if (!Array.isArray(response?.orders)) {
                this.hasError = true;
                return;
            }

            const canViewDrivers = this.args.canViewDrivers;
            this.orders = response.orders.map((order) => {
                const status = order.status?.trim();
                const statusText = status?.replace(/[-_]+/g, ' ');
                const updated = order.updated_at ? new Date(order.updated_at) : null;
                const updatedAt = updated && !Number.isNaN(updated.getTime()) ? updated.toISOString() : null;
                const driverName = canViewDrivers ? order.driver_assigned?.name : null;
                const assigned = Boolean(order.driver_assigned_uuid || order.has_driver_assigned);
                const reference = order.public_id || order.internal_id || order.tracking;

                return {
                    key: order.uuid ?? order.id ?? order.public_id,
                    publicId: order.public_id,
                    reference: reference || 'Order ID unavailable',
                    tracking: order.tracking && order.tracking !== reference ? order.tracking : null,
                    statusText: statusText ? statusText.charAt(0).toUpperCase() + statusText.slice(1) : 'Status unavailable',
                    statusTone: STATUS_TONES.get(status) ?? 'neutral',
                    driver: driverName || (assigned ? 'Assigned' : 'Unassigned'),
                    updatedAt,
                };
            });
            this.meta = response.meta;
        } catch {
            this.hasError = true;
        }
    }

    @action updateSearch(event) {
        this.searchInput = event.target.value;
    }

    @action search(event) {
        event.preventDefault();
        this.query = this.searchInput.trim();
        this.page = 1;
        this.load.perform();
    }

    @action filterStatus(event) {
        this.status = event.target.value;
        this.page = 1;
        this.load.perform();
    }

    @action clearFilters() {
        this.searchInput = '';
        this.query = '';
        this.status = '';
        this.page = 1;
        this.load.perform();
    }

    @action changePage(direction) {
        const canChangePage = direction < 0 ? this.hasPreviousPage : this.hasNextPage;
        if (this.load.isRunning || this.hasError || !canChangePage) return;

        this.page += direction;
        this.load.perform();
    }
}
