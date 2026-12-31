import Controller from '@ember/controller';
import { inject as service } from '@ember/service';
import config from '@fleetbase/console/config/environment';

const ORDERS_SHORTCUT = 'console.fleet-ops.operations.orders';
const ORDERS_ROUTE = 'console.fleet-ops.operations.orders.index';

const WORKSPACE_LINKS = [
    {
        shortcut: ORDERS_SHORTCUT,
        route: ORDERS_ROUTE,
        permission: 'fleet-ops list order',
        icon: 'boxes-stacked',
        title: 'Orders',
        description: 'Manage dispatch and track deliveries.',
        query: { status: '', layout: 'table', page: 1 },
    },
    {
        shortcut: 'console.fleet-ops.operations.orchestrator',
        permission: 'fleet-ops list order',
        icon: 'diagram-project',
        title: 'Orchestrator',
        description: 'Plan routes and assign work to drivers.',
    },
    {
        shortcut: 'console.fleet-ops.management.index',
        permission: 'fleet-ops list driver',
        icon: 'satellite-dish',
        title: 'Fleet Radar',
        description: 'Review fleet and staffing issues.',
    },
    {
        shortcut: 'console.fleet-ops.management.vehicles',
        permission: 'fleet-ops list vehicle',
        icon: 'truck',
        title: 'Vehicles',
        description: 'Manage vehicles and view their status.',
    },
    {
        shortcut: 'console.developers.api-keys',
        permission: 'developers list api-key',
        icon: 'key',
        title: 'API keys',
        description: 'Manage access for your integrations.',
    },
];

export default class ConsoleHomeController extends Controller {
    @service abilities;
    @service currentUser;
    @service universe;

    ordersRoute = ORDERS_ROUTE;

    get companyName() {
        return this.currentUser.companyName || this.currentUser.company?.name;
    }

    get marketingUrl() {
        return config.APP.marketingUrl;
    }

    get workflowLinks() {
        const menuItems = this.universe.headerMenuItems ?? [];

        return WORKSPACE_LINKS.filter((workflow) => {
            const shortcut = menuItems.find((item) => item._isShortcut && item.route === workflow.shortcut);

            return (
                shortcut?._parentId &&
                !shortcut.disabled &&
                this.abilities.can(`${shortcut._parentId} see extension`) &&
                this.abilities.can(workflow.permission) &&
                (!shortcut.permission || this.abilities.can(shortcut.permission))
            );
        });
    }

    get canReviewFailedOrders() {
        return this.workflowLinks.some((workflow) => workflow.route === ORDERS_ROUTE);
    }

    get canCreateOrders() {
        return this.abilities.can('fleet-ops create order');
    }

    get canViewOrders() {
        return this.abilities.can('fleet-ops view order');
    }

    get canViewOrderDrivers() {
        return this.abilities.can('fleet-ops view driver');
    }
}
