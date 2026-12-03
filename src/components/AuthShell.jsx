export default function AuthShell({ title, children }) {
  return (
    <main className='wrap'>
      <div className='auth'>
        <aside>
          <div>
            <span className='eyebrow'><i className='pulse-dot' />CampusConnect Access</span>
            <h1>{title}</h1>
            <p>Hackathons, concerts and matches are waiting.</p>
          </div>
          <div className='auth-highlights'>
            <span>One-click seat reservation &amp; live capacity</span>
            <span>Club tech talks, cultural nights &amp; tournaments</span>
            <span>AI-powered placement readiness estimator</span>
          </div>
        </aside>
        {children}
      </div>
    </main>
  );
}
