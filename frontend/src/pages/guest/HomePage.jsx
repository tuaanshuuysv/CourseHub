import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaChalkboardTeacher, FaPlayCircle } from 'react-icons/fa';
import PublicLayout from '@/layouts/PublicLayout';
import CourseCard from '@/components/CourseCard';
import { useCourseHub } from '@/context/CourseHubContext';

// Anh minh hoa cho tung danh muc khoa hoc tren trang chu phong cach Udemy
const CATEGORY_IMAGE_MAP = {
  'web-development': '/media/udemy/cat_web_development.png',
  'ui-ux-design': '/media/udemy/cat_design.png',
  'data-science-analytics': '/media/udemy/cat_data_science.png',
  'mobile-engineering': '/media/udemy/cat_python.png',
  'cloud-devops': '/media/udemy/cat_aws.png',
  'digital-marketing': '/media/udemy/cat_marketing.png',
};

// Man hinh trang chu phong cach Udemy ket noi truc tiep du lieu MongoDB
export default function HomePage() {
  const { courses, categories, platformStats } = useCourseHub();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const liveCourses = courses.filter((c) => c.status === 'Live');
  const activeCatObj = categories.find((cat) => cat.name === selectedCategory) || null;
  const filtered =
    selectedCategory === 'All'
      ? liveCourses
      : liveCourses.filter(
          (c) => (typeof c.category === 'object' ? c.category?.name : c.category) === selectedCategory
        );

  return (
    <PublicLayout>
      {/* Hero Banner chuan Udemy voi hop thong diep noi ben trai */}
      <section
        className="ch-udemy-hero"
        style={{ backgroundImage: 'url(/media/udemy/hero_img.png)' }}
      >
        <div className="ch-udemy-hero__card">
          <h1 className="ch-udemy-hero__title">Skills that drive your career forward</h1>
          <p className="ch-udemy-hero__sub">
            Learn web engineering, product design, data pipelines, and cloud infrastructure with structured video
            lessons, interactive quizzes, and daily learning streaks.
          </p>

          <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
            <Link to="/courses" className="ch-btn ch-btn--dark">
              Explore Courses <FaArrowRight size={12} />
            </Link>
            <Link to="/student/dashboard" className="ch-btn ch-btn--outline">
              <FaPlayCircle size={13} /> My Learning
            </Link>
          </div>

          <div className="ch-udemy-hero__metrics">
            <div className="ch-udemy-hero__metric">
              <strong>{platformStats?.liveCourses || liveCourses.length}</strong>
              <span>Live Courses</span>
            </div>
            <div className="ch-udemy-hero__metric">
              <strong>{platformStats?.categoriesCount || categories.length}</strong>
              <span>Categories</span>
            </div>
            <div className="ch-udemy-hero__metric">
              <strong>{platformStats?.instructorsCount ?? 0}</strong>
              <span>Verified Educators</span>
            </div>
          </div>
        </div>
      </section>

      {/* Khu vuc chon loc khoa hoc theo tab danh muc kieu Udemy */}
      <section style={{ padding: '12px 0 42px' }}>
        <div className="ch-container">
          <div style={{ marginBottom: 14 }}>
            <h2 className="ch-udemy-serif" style={{ fontSize: '2rem', fontWeight: 700 }}>
              A broad selection of courses
            </h2>
            <p style={{ margin: '6px 0 0', color: 'var(--ink-secondary)', fontSize: '0.98rem' }}>
              Choose from approved online video courses taught by verified educators across core technology tracks.
            </p>
          </div>

          <div className="ch-udemy-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'All'}
              onClick={() => setSelectedCategory('All')}
              className={`ch-udemy-tab ${selectedCategory === 'All' ? 'ch-udemy-tab--active' : ''}`}
            >
              All Courses ({liveCourses.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                className={`ch-udemy-tab ${selectedCategory === cat.name ? 'ch-udemy-tab--active' : ''}`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div
            style={{
              border: '1px solid var(--border)',
              padding: '26px',
              background: '#ffffff',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                gap: 16,
                flexWrap: 'wrap',
                marginBottom: 22,
              }}
            >
              <div style={{ maxWidth: 680 }}>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                  {activeCatObj ? `Expand your skills in ${activeCatObj.name}` : 'Featured CourseHub Catalog'}
                </h3>
                <p style={{ margin: '6px 0 0', color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
                  {activeCatObj?.description ||
                    'Explore hands-on MERN, Design Systems, Data Engineering, Mobile, DevOps, and Growth tracks.'}
                </p>
              </div>
              <Link
                to={activeCatObj ? `/courses?category=${encodeURIComponent(activeCatObj.slug)}` : '/courses'}
                className="ch-btn ch-btn--sm ch-btn--outline"
              >
                Explore {activeCatObj ? activeCatObj.name : 'All Courses'}
              </Link>
            </div>

            <div className="ch-grid-4">
              {filtered.slice(0, 8).map((course) => (
                <CourseCard key={course._id} course={course} basePath="/courses" />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Luoi danh muc noi bat (Top Categories) voi anh minh hoa tu Udemy-Clone */}
      <section style={{ padding: '16px 0 46px', background: '#f7f9fa', borderTop: '1px solid #e4e8eb', borderBottom: '1px solid #e4e8eb' }}>
        <div className="ch-container" style={{ paddingTop: 22 }}>
          <h2 style={{ fontSize: '1.55rem', fontWeight: 800, marginBottom: 20 }}>Top categories</h2>
          <div className="ch-grid-3">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/courses?category=${encodeURIComponent(cat.slug)}`}
                className="ch-cat-card"
              >
                <img
                  src={CATEGORY_IMAGE_MAP[cat.slug] || '/media/udemy/cat_web_development.png'}
                  alt={cat.name}
                />
                <span className="ch-cat-card__name">{cat.name}</span>
                <span className="ch-cat-card__count">
                  {cat.coursesCount || 0} {cat.coursesCount === 1 ? 'course' : 'courses'}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Banner keu goi tro thanh Giang vien kieu Udemy */}
      <section style={{ padding: '48px 0 12px' }}>
        <div className="ch-container">
          <div
            style={{
              background: '#1c1d1f',
              color: '#ffffff',
              padding: '38px 42px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 28,
              flexWrap: 'wrap',
              borderRadius: 4,
            }}
          >
            <div style={{ maxWidth: 620 }}>
              <span className="ch-badge" style={{ background: 'rgba(164,53,240,0.28)', color: '#d8b4fe' }}>
                Teach on CourseHub
              </span>
              <h2 className="ch-udemy-serif" style={{ color: '#ffffff', fontSize: '1.9rem', marginTop: 10 }}>
                Become an instructor and inspire motivated learners
              </h2>
              <p style={{ color: '#c4c9cf', margin: '10px 0 0', fontSize: '0.94rem', lineHeight: 1.6 }}>
                Submit your work experience and verified certificates from your Student Profile, then build structured
                video courses, quizzes, and track 80% net revenue inside Educator Studio.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/student/profile" className="ch-btn ch-btn--primary ch-btn--lg">
                <FaChalkboardTeacher /> Start Teaching Today
              </Link>
              <Link
                to="/instructor/dashboard"
                className="ch-btn ch-btn--outline ch-btn--lg"
                style={{ background: 'transparent', color: '#ffffff', borderColor: '#ffffff' }}
              >
                Educator Studio
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
