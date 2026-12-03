import CourseHubBrand from '@/components/CourseHubBrand';

// Khung bo cuc chung hai cot cho cac man hinh xac thuc phong cach Udemy
export default function AuthShell({ title, subtitle, children }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="ch-auth" style={{ flex: 1 }}>
        <div className="ch-auth__aside">
          <CourseHubBrand to="/" dark />
          <div style={{ maxWidth: 460 }}>
            <span className="ch-badge" style={{ background: 'rgba(164,53,240,0.22)', color: '#d8b4fe', marginBottom: 18 }}>
              MERN Stack | MongoDB + Express + React + Node
            </span>
            <h1>Learn in-demand skills with structured video courses and quizzes.</h1>
            <p style={{ color: '#c4c9cf', marginTop: 16, fontSize: '0.96rem', lineHeight: 1.6 }}>
              CourseHub connects verified educators, interactive learning studios, real-time progress tracking,
              and role-based workspaces in one platform.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 28 }}>
              <div style={{ padding: 16, borderRadius: 4, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}>
                <strong style={{ fontSize: '1.2rem', fontFamily: 'var(--font-display)', color: '#d8b4fe' }}>
                  3 Workspaces
                </strong>
                <div style={{ fontSize: '0.8rem', color: '#c4c9cf', marginTop: 4 }}>
                  Student, Educator &amp; Admin
                </div>
              </div>
              <div style={{ padding: 16, borderRadius: 4, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}>
                <strong style={{ fontSize: '1.2rem', fontFamily: 'var(--font-display)', color: '#eceb98' }}>
                  JWT + OTP
                </strong>
                <div style={{ fontSize: '0.8rem', color: '#c4c9cf', marginTop: 4 }}>
                  Email Verification &amp; Google OAuth
                </div>
              </div>
            </div>
          </div>
          <div style={{ fontSize: '0.82rem', color: '#9ca3af' }}>
            CourseHub Online Learning Platform | Built with MERN Stack
          </div>
        </div>

        <div className="ch-auth__panel">
          <div className="ch-auth__box">
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>{title}</h2>
            <p style={{ color: 'var(--ink-muted)', marginTop: 6, marginBottom: 22, fontSize: '0.92rem' }}>{subtitle}</p>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
