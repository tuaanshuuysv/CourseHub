import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FaList, FaSearch, FaStar, FaThLarge, FaTimes } from 'react-icons/fa';
import PublicLayout from '@/layouts/PublicLayout';
import WorkspaceLayout from '@/layouts/WorkspaceLayout';
import CourseCard from '@/components/CourseCard';
import { useCourseHub } from '@/context/CourseHubContext';
import { api } from '@/api/client';

// Man hinh danh muc tat ca khoa hoc voi thanh tab danh muc va bo loc nam ngang
export default function AllCoursesPage({ insideStudent = false }) {
  const { categories } = useCourseHub();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'All';

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [level, setLevel] = useState('All');
  const [sortBy, setSortBy] = useState('popular');
  const [viewMode, setViewMode] = useState('grid');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const basePath = insideStudent ? '/student/courses' : '/courses';
  const pageLimit = insideStudent ? 9 : 12;

  // Dong bo tu khoa tim kiem va danh muc tu URL query params
  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setCategory(searchParams.get('category') || 'All');
    setPage(1);
  }, [searchParams]);

  // Goi API /api/courses moi khi bo loc, sap xep hoac trang thay doi
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set('q', query.trim());
        if (category !== 'All') params.set('category', category);
        if (level !== 'All') params.set('level', level);
        params.set('sort', sortBy);
        params.set('page', String(page));
        params.set('limit', String(pageLimit));

        const res = await api.get(`/api/courses?${params.toString()}`);
        if (!active) return;
        setItems(res.courses || []);
        setPagination(res.pagination || { page: 1, limit: pageLimit, total: 0, totalPages: 1 });
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, category, level, sortBy, page, pageLimit]);

  const activeCategories = categories.filter((c) => c.isActive !== false);
  const hasActiveFilter = Boolean(query.trim() || category !== 'All' || level !== 'All');

  const handleSelectCategory = (slug) => {
    setCategory(slug);
    setPage(1);
    const nextParams = new URLSearchParams(searchParams);
    if (slug === 'All') nextParams.delete('category');
    else nextParams.set('category', slug);
    setSearchParams(nextParams, { replace: true });
  };

  const handleResetFilters = () => {
    setQuery('');
    setCategory('All');
    setLevel('All');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const content = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Hang 1: Day tab danh muc khoa hoc nam ngang tren 1 dong */}
      <div className="ch-udemy-tabs" role="tablist" style={{ marginBottom: 0 }}>
        <button
          type="button"
          role="tab"
          aria-selected={category === 'All'}
          onClick={() => handleSelectCategory('All')}
          className={`ch-udemy-tab ${category === 'All' ? 'ch-udemy-tab--active' : ''}`}
        >
          All Categories
        </button>
        {activeCategories.map((cat) => (
          <button
            key={cat._id}
            type="button"
            role="tab"
            aria-selected={category === cat.slug}
            onClick={() => handleSelectCategory(cat.slug)}
            className={`ch-udemy-tab ${category === cat.slug ? 'ch-udemy-tab--active' : ''}`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Hang 2: Thanh cong cu tim kiem, loc trinh do, sap xep va che do xem nam ngang */}
      <div className="ch-card" style={{ padding: '14px 18px' }}>
        <div className="ch-filter-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <div style={{ position: 'relative', width: 240 }}>
              <FaSearch size={13} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--ink-muted)' }} />
              <input
                className="ch-input"
                style={{ paddingLeft: 34, paddingTop: 8, paddingBottom: 8 }}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search courses..."
              />
            </div>

            <div className="ch-tab-strip">
              {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => {
                    setLevel(lv);
                    setPage(1);
                  }}
                  className={`ch-btn ch-btn--sm ${level === lv ? 'ch-btn--dark' : 'ch-btn--outline'}`}
                >
                  {lv === 'All' ? 'All Levels' : lv}
                </button>
              ))}
            </div>

            {hasActiveFilter && (
              <button type="button" onClick={handleResetFilters} className="ch-btn ch-btn--sm ch-btn--ghost">
                <FaTimes size={11} /> Clear
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>
              {loading ? 'Loading...' : `${pagination.total} results`}
            </span>

            <select
              className="ch-select"
              style={{ width: 162, paddingTop: 8, paddingBottom: 8 }}
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
            >
              <option value="popular">Most Popular</option>
              <option value="newest">Newest</option>
              <option value="rating">Highest Rated</option>
              <option value="price-asc">Lowest Price</option>
              <option value="price-desc">Highest Price</option>
            </select>

            <button
              type="button"
              className={`ch-icon-btn ${viewMode === 'grid' ? 'ch-btn--primary' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid View"
            >
              <FaThLarge size={14} />
            </button>
            <button
              type="button"
              className={`ch-icon-btn ${viewMode === 'list' ? 'ch-btn--primary' : ''}`}
              onClick={() => setViewMode('list')}
              title="List View"
            >
              <FaList size={14} />
            </button>
          </div>
        </div>
      </div>

      {!loading && items.length === 0 ? (
        <div className="ch-card ch-card--pad" style={{ textAlign: 'center', padding: 48 }}>
          <h3 style={{ marginBottom: 8 }}>No courses found</h3>
          <p style={{ color: 'var(--ink-muted)', marginBottom: 16 }}>
            Try clearing your search keyword or selecting another category.
          </p>
          <button type="button" onClick={handleResetFilters} className="ch-btn ch-btn--sm ch-btn--outline">
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className={insideStudent ? 'ch-grid-3' : 'ch-grid-4'}>
          {items.map((course) => (
            <CourseCard key={course._id} course={course} basePath={basePath} />
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {items.map((course) => {
            const hasDiscount =
              Boolean(course.enableDiscount) &&
              typeof course.discountPrice === 'number' &&
              course.discountPrice < course.price;
            const effectivePrice = hasDiscount ? course.discountPrice : course.price;
            const ratingLabel =
              (course.rating?.count ?? 0) > 0 ? Number(course.rating.average || 0).toFixed(1) : 'New';

            return (
              <div
                key={course._id}
                className="ch-card ch-card--pad ch-card--hover"
                style={{ display: 'grid', gridTemplateColumns: '220px 1fr auto', gap: 20, alignItems: 'center' }}
              >
                <img
                  src={course.thumbnail || course.image || '/media/udemy/web_dev_1.jpg'}
                  alt={course.title}
                  style={{ width: 220, height: 124, objectFit: 'cover', borderRadius: 0 }}
                />
                <div>
                  <span className="ch-badge ch-badge--teal">
                    {course.category?.name || 'General'} | {course.level}
                  </span>
                  <Link
                    to={`${basePath}/${course._id}`}
                    style={{ display: 'block', fontSize: '1.1rem', fontWeight: 800, marginTop: 8 }}
                  >
                    {course.title}
                  </Link>
                  <p style={{ margin: '6px 0', color: 'var(--ink-muted)', fontSize: '0.88rem' }}>{course.subtitle}</p>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                    By <strong>{course.instructor?.name || 'Instructor'}</strong> | {course.duration}{' '}
                    {course.durationUnit?.toLowerCase() || 'hrs'} |{' '}
                    <FaStar style={{ color: '#e59819', verticalAlign: '-2px' }} /> {ratingLabel}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      fontSize: '1.35rem',
                      fontWeight: 800,
                      color: 'var(--ink)',
                      fontFamily: 'var(--font-display)',
                    }}
                  >
                    {effectivePrice === 0 ? 'Free' : `$${effectivePrice}`}
                  </div>
                  {hasDiscount && (
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', textDecoration: 'line-through' }}>
                      ${course.price}
                    </div>
                  )}
                  <Link to={`${basePath}/${course._id}`} className="ch-btn ch-btn--sm ch-btn--primary" style={{ marginTop: 10 }}>
                    View Details
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 14 }}>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="ch-btn ch-btn--sm ch-btn--outline"
          >
            Previous
          </button>
          <span style={{ alignSelf: 'center', fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
            Page {pagination.page} / {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            className="ch-btn ch-btn--sm ch-btn--outline"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );

  if (insideStudent) {
    return (
      <WorkspaceLayout
        variant="student"
        title="Browse Courses"
        subtitle="Discover new skills and add courses to your learning workspace"
      >
        {content}
      </WorkspaceLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="ch-container" style={{ paddingTop: 28 }}>
        <div style={{ marginBottom: 18 }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>All Courses</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--ink-muted)', fontSize: '0.94rem' }}>
            Filter by category, level, keyword, or sort order to find your next course.
          </p>
        </div>
        {content}
      </div>
    </PublicLayout>
  );
}
