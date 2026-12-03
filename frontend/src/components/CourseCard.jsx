import { Link } from 'react-router-dom';
import { FaClock, FaHeart, FaRegHeart, FaRegStar, FaShoppingBag, FaStar, FaStarHalfAlt, FaUsers } from 'react-icons/fa';
import { useCourseHub } from '@/context/CourseHubContext';

// Hien thi day 5 ngoi sao danh gia phong cach Udemy
function StarRow({ rating = 0 }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 1, color: '#e59819', fontSize: '0.78rem' }}>
      {[1, 2, 3, 4, 5].map((star) => {
        if (rating >= star) return <FaStar key={star} />;
        if (rating >= star - 0.5) return <FaStarHalfAlt key={star} />;
        return <FaRegStar key={star} />;
      })}
    </span>
  );
}

// The hien thi thong tin tom tat cua mot khoa hoc phong cach Udemy
export default function CourseCard({ course, basePath = '/courses', showEnrollActions = true }) {
  const { wishlistIds, toggleWishlist, addToCart, enrolledIds } = useCourseHub();
  const id = course._id || course.id;
  const isWished = wishlistIds.includes(id);
  const isEnrolled = enrolledIds.includes(id);

  const catName = typeof course.category === 'object' ? course.category?.name : course.category;
  const hasDiscount =
    Boolean(course.enableDiscount) &&
    typeof course.discountPrice === 'number' &&
    course.discountPrice < course.price;
  const effectivePrice = hasDiscount ? course.discountPrice : course.price;
  const ratingCount = course.rating?.count ?? 0;
  const ratingAvg = Number(course.rating?.average || 0);
  const isTopRated = ratingCount > 0 && ratingAvg >= 4.5;

  return (
    <article className="ch-course-card">
      <div className="ch-course-card__media">
        <Link to={`${basePath}/${id}`}>
          <img src={course.thumbnail || course.image || '/media/udemy/web_dev_1.jpg'} alt={course.title} />
        </Link>
        <div className="ch-course-card__top-tags">
          <span
            className="ch-badge"
            style={{ background: 'rgba(28,29,31,0.86)', color: '#ffffff' }}
          >
            {catName || 'Course'}
          </span>
          {showEnrollActions && (
            <button
              type="button"
              onClick={() => toggleWishlist(id)}
              title={isWished ? 'Remove from wishlist' : 'Save to wishlist'}
              className="ch-icon-btn"
              style={{ width: 30, height: 30, background: 'rgba(255,255,255,0.95)', borderRadius: 999 }}
            >
              {isWished ? <FaHeart style={{ color: '#a435f0' }} size={13} /> : <FaRegHeart size={13} />}
            </button>
          )}
        </div>
      </div>

      <div className="ch-course-card__body">
        <Link to={`${basePath}/${id}`} className="ch-course-card__title">
          {course.title}
        </Link>

        <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {course.instructor?.name || 'CourseHub Educator'}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {ratingCount > 0 ? (
            <>
              <strong style={{ fontSize: '0.84rem', color: '#b4690e' }}>{ratingAvg.toFixed(1)}</strong>
              <StarRow rating={ratingAvg} />
              <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>({ratingCount})</span>
            </>
          ) : (
            <span className="ch-badge ch-badge--neutral" style={{ fontSize: '0.7rem' }}>
              New Course
            </span>
          )}
          {isTopRated && (
            <span className="ch-badge ch-badge--amber" style={{ fontSize: '0.7rem' }}>
              Top Rated
            </span>
          )}
        </div>

        <div className="ch-course-card__meta" style={{ marginTop: 'auto' }}>
          <span>{course.level}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <FaClock size={11} /> {course.duration} {course.durationUnit?.toLowerCase() || 'hrs'}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <FaUsers size={11} /> {(course.studentsEnrolled || 0).toLocaleString()}
          </span>
        </div>
      </div>

      <div className="ch-course-card__footer">
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 7 }}>
          <strong style={{ fontSize: '1.12rem', fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
            {effectivePrice === 0 ? 'Free' : `$${effectivePrice}`}
          </strong>
          {hasDiscount && (
            <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', textDecoration: 'line-through' }}>
              ${course.price}
            </span>
          )}
        </div>

        {showEnrollActions ? (
          isEnrolled ? (
            <Link to={`/student/learning/${id}`} className="ch-btn ch-btn--sm ch-btn--outline">
              Continue
            </Link>
          ) : (
            <button type="button" onClick={() => addToCart(id)} className="ch-btn ch-btn--sm ch-btn--primary">
              <FaShoppingBag size={11} /> Add to Cart
            </button>
          )
        ) : (
          <Link to={`${basePath}/${id}`} className="ch-btn ch-btn--sm ch-btn--outline">
            See Details
          </Link>
        )}
      </div>
    </article>
  );
}
