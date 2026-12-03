import { Link } from 'react-router-dom';

// Thanh phan hien thi logo va ten thuong hieu CourseHub phong cach Udemy
export default function CourseHubBrand({ to = '/', dark = false, compact = false }) {
  return (
    <Link to={to} className={`ch-brand ${dark ? 'ch-brand--dark' : ''}`}>
      <span className="ch-brand__mark" aria-hidden="true">
        <svg viewBox="0 0 36 36" width="32" height="32" fill="none">
          <rect width="36" height="36" rx="6" fill={dark ? '#a435f0' : '#1c1d1f'} />
          <path d="M10 15L18 9L26 15" stroke={dark ? '#ffffff' : '#a435f0'} strokeWidth="3.2" strokeLinecap="square" />
          <path d="M12 19V25.5H24V19" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="square" />
        </svg>
      </span>
      {!compact && (
        <span className="ch-brand__text">
          Course<span>Hub</span>
        </span>
      )}
    </Link>
  );
}
