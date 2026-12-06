import { ChevronDown, ClipboardList, Search } from 'lucide-react';
import { useRef, useState } from 'react';

const orders = [
    { id: 'FB-1042', destination: 'Marina Bay', status: 'Started', tone: 'blue' },
    { id: 'FB-1043', destination: 'Changi hub', status: 'Dispatched', tone: 'blue' },
    { id: 'FB-1044', destination: 'Jurong depot', status: 'Created', tone: 'gray' },
    { id: 'FB-1045', destination: 'Tuas terminal', status: 'Completed', tone: 'green' },
    { id: 'FB-1046', destination: 'Woodlands', status: 'Failed', tone: 'red' },
];

const statuses = [...new Set(orders.map(order => order.status))];

export default function OrdersPreview() {
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState('');
    const searchInput = useRef(null);
    const search = query.trim().toLowerCase();
    const filtered = orders.filter(order =>
        (!status || order.status === status) &&
        `${order.id} ${order.destination}`.toLowerCase().includes(search)
    );
    const isFiltered = Boolean(search || status);
    const count = isFiltered ? `${filtered.length} of ${orders.length} orders` : `${orders.length} orders`;

    function clearFilters() {
        setQuery('');
        setStatus('');
        searchInput.current?.focus();
    }

    return (
        <div className="platform-board orders-preview">
            <div className="platform-pane-header">
                <span className="platform-icon"><ClipboardList aria-hidden="true" /></span>
                <div>
                    <h3 id="platform-orders-heading">Orders</h3>
                    <p>Sample workspace</p>
                </div>
                <span className="orders-preview-count" role="status">{count}</span>
            </div>
            <div className="orders-preview-controls" role="group" aria-label="Filter sample orders">
                <label>
                    Search orders
                    <span className="orders-preview-field">
                        <Search aria-hidden="true" />
                        <input ref={searchInput} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Order ID or destination" />
                    </span>
                </label>
                <label>
                    Status
                    <span className="orders-preview-field orders-preview-select">
                        <select value={status} onChange={event => setStatus(event.target.value)}>
                            <option value="">All statuses</option>
                            {statuses.map(value => <option key={value}>{value}</option>)}
                        </select>
                        <ChevronDown aria-hidden="true" />
                    </span>
                </label>
            </div>
            <table className="platform-table orders-preview-table" aria-labelledby="platform-orders-heading">
                <thead>
                    <tr><th scope="col">Order</th><th scope="col">Destination</th><th scope="col">Status</th></tr>
                </thead>
                <tbody>
                    {filtered.map(order => (
                        <tr key={order.id}>
                            <th scope="row">{order.id}</th>
                            <td>{order.destination}</td>
                            <td><span className={`platform-status platform-status--${order.tone}`}>{order.status}</span></td>
                        </tr>
                    ))}
                    {filtered.length === 0 && (
                        <tr>
                            <td className="orders-preview-empty" colSpan={3}>
                                <p>No orders match your filters.</p>
                                <button type="button" onClick={clearFilters}>Clear filters</button>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
