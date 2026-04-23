import { useEffect, useState } from 'react';

const AdBox = ({ width, height, label }) => (
    <div style={{
        width: '100%',
        height,
        background: '#0d1117',
        border: '1px solid #1e293b',
        borderRadius: 16,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        color: '#475569',
        fontSize: 12,
        fontFamily: 'DM Sans, sans-serif',
    }}>
        <span style={{ fontSize: 24 }}>📢</span>
        <span style={{ color: '#334155', fontSize: 11 }}>Ad</span>
    </div>
);

export default function Layout({ children, showAds = true }) {
    const [screenWidth, setScreenWidth] = useState(0);

    useEffect(() => {
        setScreenWidth(window.innerWidth);
        const handle = () => setScreenWidth(window.innerWidth);
        window.addEventListener('resize', handle);
        return () => window.removeEventListener('resize', handle);
    }, []);

    const isTablet = screenWidth >= 768;
    const isDesktop = screenWidth >= 1100;

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #06090f; }

        .layout-root {
          min-height: 100vh;
          background: #06090f;
          display: flex;
          flex-direction: column;
        }

        .layout-body {
          display: flex;
          flex: 1;
          justify-content: center;
        }

        .layout-inner {
          display: flex;
          width: 100%;
          max-width: 1400px;
          gap: 24px;
          padding: 0 16px;
          align-items: flex-start;
        }

        .layout-main {
          flex: 1;
          min-width: 0;
        }

        .layout-ads {
          width: 280px;
          flex-shrink: 0;
          padding-top: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          position: sticky;
          top: 20px;
        }

        .inline-ad {
          margin: 20px 0;
          display: flex;
          justify-content: center;
        }

        .ad-label {
          font-size: 9px;
          color: #1e293b;
          text-align: right;
          margin-bottom: 2px;
          font-family: 'DM Sans', sans-serif;
          letter-spacing: 0.5px;
        }

        /* ── Enterprise Footer ── */
        .layout-footer {
          background: #060a10;
          border-top: 1px solid #1e293b;
          padding: 40px 0 24px;
          margin-top: 48px;
          font-family: 'DM Sans', sans-serif;
        }

        .footer-inner {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 32px;
        }

        .footer-top {
          display: flex;
          flex-wrap: wrap;
          gap: 40px;
          justify-content: space-between;
          margin-bottom: 36px;
        }

        .footer-brand {
          flex: 1;
          min-width: 200px;
          max-width: 280px;
        }

        .footer-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }

        .footer-logo-mark {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #2563eb;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 800;
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .footer-logo-text {
          font-family: 'Sora', sans-serif;
          font-size: 16px;
          font-weight: 700;
        }

        .footer-logo-text .blue { color: #60a5fa; }
        .footer-logo-text .orange { color: #fb923c; }

        .footer-tagline {
          font-size: 13px;
          color: #475569;
          line-height: 1.6;
        }

        .footer-cols {
          display: flex;
          flex-wrap: wrap;
          gap: 40px;
          flex: 2;
          justify-content: flex-end;
        }

        .footer-col { min-width: 120px; }

        .footer-col-title {
          font-size: 11px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 14px;
          font-family: 'Sora', sans-serif;
        }

        .footer-links {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .footer-links a {
          font-size: 13px;
          color: #475569;
          text-decoration: none;
          transition: color 0.2s;
        }

        .footer-links a:hover { color: #94a3b8; }

        .footer-divider {
          border: none;
          border-top: 1px solid #1e293b;
          margin-bottom: 20px;
        }

        .footer-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
        }

        .footer-copy {
          font-size: 12px;
          color: #334155;
        }

        .footer-badges {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .footer-badge {
          font-size: 11px;
          color: #334155;
          border: 1px solid #1e293b;
          border-radius: 6px;
          padding: 3px 10px;
          font-family: 'Sora', sans-serif;
        }
      `}</style>

            <div className="layout-root">
                <div className="layout-body">
                    <div className="layout-inner">

                        {/* Main Content */}
                        <div className="layout-main">
                            {!isTablet && showAds && (
                                <div className="inline-ad">
                                    <div>
                                        <div className="ad-label">Ad</div>
                                        <AdBox width={320} height={50} label="Banner Ad" />
                                    </div>
                                </div>
                            )}

                            {children}

                            {!isTablet && showAds && (
                                <div className="inline-ad">
                                    <div>
                                        <div className="ad-label">Ad</div>
                                        <AdBox width={320} height={100} label="Banner Ad" />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Right Ad Sidebar */}
                        {isTablet && showAds && (
                            <div className="layout-ads">
                                <div>
                                    <div className="ad-label">Ad</div>
                                    <AdBox width={300} height={250} label="Medium Rectangle" />
                                </div>
                                <div>
                                    <div className="ad-label">Ad</div>
                                    <AdBox width={300} height={250} label="Medium Rectangle" />
                                </div>
                                {isDesktop && (
                                    <div>
                                        <div className="ad-label">Ad</div>
                                        <AdBox width={300} height={600} label="Half Page Ad" />
                                    </div>
                                )}
                            </div>
                        )}

                    </div>
                </div>

                {/* ── Enterprise Footer ── */}
                <footer className="layout-footer">
                    <div className="footer-inner">
                        <div className="footer-top">
                            <div className="footer-brand">
                                <div className="footer-logo">
                                    <div className="footer-logo-mark">BB</div>
                                    <span className="footer-logo-text">
                                        <span className="blue">Brain</span>
                                        <span className="orange">Blitz</span>
                                    </span>
                                </div>
                                <p className="footer-tagline">
                                    Adaptive mock tests and analytics to help you ace competitive exams.
                                </p>
                            </div>
                            <div className="footer-cols">
                                <div className="footer-col">
                                    <div className="footer-col-title">Platform</div>
                                    <ul className="footer-links">
                                        <li><a href="#">Mock Tests</a></li>
                                        <li><a href="#">Practice Mode</a></li>
                                        <li><a href="#">Analytics</a></li>
                                        <li><a href="#">Leaderboard</a></li>
                                    </ul>
                                </div>
                                <div className="footer-col">
                                    <div className="footer-col-title">Support</div>
                                    <ul className="footer-links">
                                        <li><a href="#">Help Center</a></li>
                                        <li><a href="#">Contact Us</a></li>
                                        <li><a href="#">Report Issue</a></li>
                                    </ul>
                                </div>
                                <div className="footer-col">
                                    <div className="footer-col-title">Legal</div>
                                    <ul className="footer-links">
                                        <li><a href="#">Privacy Policy</a></li>
                                        <li><a href="#">Terms of Use</a></li>
                                        <li><a href="#">Cookie Policy</a></li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <hr className="footer-divider" />

                        <div className="footer-bottom">
                            <span className="footer-copy">
                                © {new Date().getFullYear()} BrainBlitz. All rights reserved.
                            </span>
                            <div className="footer-badges">
                                <span className="footer-badge">v1.0.0</span>
                                <span className="footer-badge">SOC 2 Ready</span>
                                <span className="footer-badge">GDPR</span>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}