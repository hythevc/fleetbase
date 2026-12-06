import React, { useEffect, useState } from 'react';
import { ArrowRight, Boxes, MapPin, Menu, Route, X } from 'lucide-react';
import DemoForm from './DemoForm.jsx';
import Platform from './Platform.jsx';

const consoleOrigin = import.meta.env.VITE_FLEETBASE_CONSOLE_URL || 'https://hythe-fleetbase.vercel.app';
const signInUrl = new URL('/auth', consoleOrigin).href;
const demoUrl = new URL('/auth?demo=1', consoleOrigin).href;
const defaultLogo = '/fleetbase-logo.svg';
const originalLogo = 'https://flb-assets.s3.ap-southeast-1.amazonaws.com/static/fleetbase-logo.png';

function publicImage(value) {
    if (typeof value !== 'string') return null;
    try {
        const image = new URL(value);
        return image.protocol === 'https:' && !image.username && !image.password ? image.href : null;
    } catch {
        return null;
    }
}

async function fetchPublic(path) {
    const response = await fetch(path, { credentials: 'omit', headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(7000) });
    if (!response.ok) throw new Error('Fleetbase API unavailable');
    return response.json();
}

function Brand({ logo }) {
    return (
        <a className="brand" href="#top" aria-label="Fleetbase home">
            <img src={logo} width="812" height="137" alt="Fleetbase" onError={event => {
                if (event.currentTarget.getAttribute('src') !== defaultLogo) event.currentTarget.src = defaultLogo;
            }} />
        </a>
    );
}

function Links({ onNavigate, onIntegrations }) {
    return (
        <>
            <a href="#platform" onClick={onNavigate}>Platform</a>
            <a href="#workflows" onClick={onNavigate}>Workflows</a>
            <a href="#integrations" onClick={() => { onIntegrations(); onNavigate?.(); }}>Integrations</a>
        </>
    );
}

function Header({ logo, onIntegrations }) {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);
    return (
        <header className="site-header" onKeyDown={event => {
            if (event.key === 'Escape' && open) {
                close();
                document.getElementById('menu-toggle')?.focus();
            }
        }}>
            <div className="container header-row">
                <Brand logo={logo} />
                <nav className="desktop-nav" aria-label="Main navigation"><Links onIntegrations={onIntegrations} /></nav>
                <div className="header-actions">
                    <a className="sign-in" href={signInUrl}>Sign in</a>
                    <a className="demo-sign-in" href={demoUrl}>Demo sign-in</a>
                    <a className="button primary header-demo" href="#request-demo">Request a demo</a>
                    <button className="menu-toggle" id="menu-toggle" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(value => !value)}>
                        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
                    </button>
                </div>
            </div>
            <nav id="mobile-nav" className="container mobile-nav" aria-label="Mobile navigation" hidden={!open}>
                <Links onNavigate={close} onIntegrations={onIntegrations} />
                <a href={signInUrl} onClick={close}>Sign in</a>
                <a href={demoUrl} onClick={close}>Demo sign-in</a>
                <a className="button primary" href="#request-demo" onClick={close}>Request a demo</a>
            </nav>
        </header>
    );
}

function Hero() {
    return (
        <section className="container hero" aria-labelledby="hero-title">
            <div className="hero-copy">
                <h1 id="hero-title">Clarity from order to delivery.</h1>
                <p>Plan, dispatch, and track work in one logistics workspace.</p>
                <div className="hero-actions">
                    <a className="button primary" href="#request-demo">Request a demo</a>
                    <a className="button secondary" href="#workflows">Explore workflows <ArrowRight size={17} aria-hidden="true" /></a>
                </div>
            </div>
            <div className="hero-photo">
                <img src="/logistics-terminal.webp" width="1800" height="750" alt="Aerial view of trucks lined up at a logistics terminal" fetchPriority="high" />
                <div className="hero-dispatch" role="group" aria-label="Sample dispatch board">
                    <div className="hero-dispatch-heading">
                        <span className="workflow-icon"><Route size={19} aria-hidden="true" /></span>
                        <div><h2>Dispatch board</h2><p>Sample workspace</p></div>
                    </div>
                    <ul>
                        <li><span>FB-1042</span><span className="dispatch-state active">Started</span></li>
                        <li><span>FB-1043</span><span className="dispatch-state active">Dispatched</span></li>
                        <li><span>FB-1044</span><span className="dispatch-state">Created</span></li>
                    </ul>
                </div>
            </div>
        </section>
    );
}

const workflows = [
    { title: 'Manage orders', description: 'Bring orders in by spreadsheet or API. Define the steps each order follows from intake to delivery.', icon: Boxes },
    { title: 'Dispatch and route', description: 'Assign drivers, plan routes, and use Radar to see which jobs need attention.', icon: Route },
    { title: 'Keep customers informed', description: 'Share shipment status and capture proof of delivery. Give customers a portal for their orders.', icon: MapPin },
];

function Workflows() {
    return (
        <section className="container workflow-section" id="workflows" aria-labelledby="workflows-title">
            <h2 id="workflows-title">Operate from one workspace.</h2>
            <ul className="workflow-grid">
                {workflows.map(({ title, description, icon: Icon }) => (
                    <li key={title} className="workflow-card">
                        <span className="workflow-icon"><Icon size={22} aria-hidden="true" /></span>
                        <h3>{title}</h3>
                        <p>{description}</p>
                    </li>
                ))}
            </ul>
        </section>
    );
}

function Footer({ logo, status, onIntegrations }) {
    const description = { online: 'Operational', offline: 'Unavailable', checking: 'Checking' };
    return (
        <footer className="container footer-row" aria-label="Footer">
            <Brand logo={logo} />
            <nav aria-label="Footer navigation">
                <Links onIntegrations={onIntegrations} />
                <a href={signInUrl}>Sign in</a>
            </nav>
            <a className="status-link" href="/api/status" aria-label={`Service status ${description[status]}`}>
                <span className={`service-dot ${status}`} aria-hidden="true" />Service status
            </a>
        </footer>
    );
}

export default function App() {
    const [logo, setLogo] = useState(defaultLogo);
    const [status, setStatus] = useState('checking');
    const [activeTab, setActiveTab] = useState(() => location.hash === '#integrations' ? 'integrations' : 'dispatch');

    useEffect(() => {
        let current = true;
        fetchPublic('/api/branding').then(({ brand }) => {
            if (!current || !brand) return;
            const theme = brand.default_theme === 'light' ? 'light' : 'dark';
            document.documentElement.dataset.theme = theme;
            const serverLogo = publicImage(brand.logo_url);
            if (serverLogo && serverLogo !== originalLogo) setLogo(serverLogo);
            const icon = publicImage(brand.icon_url);
            if (icon) document.querySelector('link[rel="icon"]').href = icon;
        }).catch(() => {});
        fetchPublic('/api/status').then(data => { if (current) setStatus(data.status === 'ok' ? 'online' : 'offline'); })
            .catch(() => { if (current) setStatus('offline'); });
        const updateFromHash = () => { if (location.hash === '#integrations') setActiveTab('integrations'); };
        window.addEventListener('hashchange', updateFromHash);
        return () => { current = false; window.removeEventListener('hashchange', updateFromHash); };
    }, []);

    const showIntegrations = () => setActiveTab('integrations');
    return (
        <div id="top">
            <a className="skip-link" href="#main">Skip to content</a>
            <Header logo={logo} onIntegrations={showIntegrations} />
            <main id="main">
                <Hero />
                <Workflows />
                <div id="integrations" />
                <Platform activeTab={activeTab} onTabChange={setActiveTab} consoleUrl={signInUrl} demoUrl={demoUrl} />
                <DemoForm demoUrl={demoUrl} />
            </main>
            <Footer logo={logo} status={status} onIntegrations={showIntegrations} />
        </div>
    );
}
