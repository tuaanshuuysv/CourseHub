import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaArrowRight,
  FaBriefcase,
  FaCamera,
  FaCertificate,
  FaChalkboardTeacher,
  FaCheck,
  FaCheckCircle,
  FaClock,
  FaEnvelope,
  FaExternalLinkAlt,
  FaFire,
  FaGlobe,
  FaLock,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaPlus,
  FaShieldAlt,
  FaTrash,
  FaTrophy,
  FaUpload,
  FaUserEdit,
  FaUserTie,
} from 'react-icons/fa';
import WorkspaceLayout from '@/layouts/WorkspaceLayout';
import { useCourseHub } from '@/context/CourseHubContext';
import { api, setStoredToken } from '@/api/client';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// Khoi tao mot dong kinh nghiem lam viec trong moi
function createEmptyExperience() {
  return {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    organization: '',
    position: '',
    startDate: '',
    endDate: '',
    supervisorName: '',
    supervisorContact: '',
  };
}

// Khoi tao mot dong chung chi trong moi
function createEmptyCertificate() {
  return {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: '',
    imageUrl: '',
    uploading: false,
  };
}

// Chuan hoa lien ket website de mo an toan trong tab moi
function normalizeExternalUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

// Man hinh ho so ca nhan hoc vien phong cach Udemy sac net voi header toi va thanh tab ngang
export default function StudentProfilePage() {
  const { currentUser, setCurrentUser, streak, setStreak, notify } = useCourseHub();
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [submittingApplication, setSubmittingApplication] = useState(false);

  // Thong tin ho so ca nhan
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phonenumber, setPhonenumber] = useState(currentUser?.phonenumber || '');
  const [address, setAddress] = useState('');
  const [website, setWebsite] = useState(currentUser?.website || '');
  const [bio, setBio] = useState(currentUser?.bio || '');

  // Form doi mat khau
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Form dang ky tro thanh Giang vien kem kinh nghiem lam viec va chung chi
  const [instructorApp, setInstructorApp] = useState(null);
  const [occupation, setOccupation] = useState('');
  const [introduction, setIntroduction] = useState('');
  const [workExperience, setWorkExperience] = useState([createEmptyExperience()]);
  const [certificates, setCertificates] = useState([createEmptyCertificate()]);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await api.get('/api/student/profile');
        if (!active) return;
        if (res.user) {
          setCurrentUser(res.user);
          setName(res.user.name || '');
          setEmail(res.user.email || '');
          setPhonenumber(res.user.phonenumber || '');
          setWebsite(res.user.website || '');
          setBio(res.user.bio || '');
        }
        setAddress(res.student?.address || '');
        if (res.streak) setStreak(res.streak);
        setInstructorApp(res.instructorApplication || null);
      } catch (err) {
        if (active) notify(err.message, 'danger');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [setCurrentUser, setStreak, notify]);

  // Xu ly chon tep va tai len anh dai dien that qua multipart/form-data
  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      notify('Please select a valid image file (JPG, PNG, WEBP, GIF)', 'danger');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      notify('Avatar image must be 5MB or smaller', 'danger');
      return;
    }

    const formData = new FormData();
    formData.append('avatar', file);
    setUploadingAvatar(true);
    try {
      const res = await api.upload('/api/student/profile/avatar', formData);
      if (res.user) setCurrentUser(res.user);
      notify(res.message || 'Avatar updated successfully');
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Luu thay doi thong tin ho so ca nhan
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/api/student/profile', {
        name,
        email,
        phonenumber,
        address,
        website,
        bio,
      });
      if (res.user) setCurrentUser(res.user);
      notify(res.message || 'Profile updated successfully');
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setSavingProfile(false);
    }
  };

  // Doi mat khau va luu lai JWT moi de phien lam viec khong bi ngat
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      notify('New password must be at least 6 characters', 'danger');
      return;
    }
    if (newPassword !== confirmPassword) {
      notify('New password confirmation does not match', 'danger');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await api.put('/api/student/change-password', {
        currentPassword,
        newPassword,
      });
      if (res.token) setStoredToken(res.token);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      notify(res.message || 'Password changed successfully');
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setSavingPassword(false);
    }
  };

  // Cap nhat truong cua mot muc kinh nghiem lam viec
  const updateExperienceField = (id, field, value) => {
    setWorkExperience((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  // Cap nhat ten cua mot chung chi
  const updateCertificateName = (id, value) => {
    setCertificates((prev) => prev.map((item) => (item.id === id ? { ...item, name: value } : item)));
  };

  // Tai len anh chup chung chi va hien thi xem truoc
  const handleCertificateUpload = async (certId, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      notify('Please select a valid image file (JPG, PNG, WEBP, GIF)', 'danger');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      notify('Certificate image must be 5MB or smaller', 'danger');
      return;
    }

    setCertificates((prev) => prev.map((item) => (item.id === certId ? { ...item, uploading: true } : item)));
    try {
      const formData = new FormData();
      formData.append('certificate', file);
      const res = await api.upload('/api/student/become-instructor/certificate', formData);
      setCertificates((prev) =>
        prev.map((item) => (item.id === certId ? { ...item, imageUrl: res.imageUrl, uploading: false } : item))
      );
      notify(res.message || 'Certificate photo uploaded');
    } catch (err) {
      setCertificates((prev) => prev.map((item) => (item.id === certId ? { ...item, uploading: false } : item)));
      notify(err.message, 'danger');
    }
  };

  // Gui don dang ky tro thanh Giang vien cho Admin phe duyet
  const handleBecomeInstructor = async (e) => {
    e.preventDefault();

    const formattedWork = workExperience.map((item) => ({
      organization: item.organization.trim(),
      position: item.position.trim(),
      startDate: item.startDate.trim(),
      endDate: item.endDate.trim() || 'Present',
      supervisor: {
        name: item.supervisorName.trim(),
        contact: item.supervisorContact.trim(),
      },
    }));

    const hasIncompleteWork = formattedWork.some(
      (item) =>
        !item.organization ||
        !item.position ||
        !item.startDate ||
        !item.supervisor.name ||
        !item.supervisor.contact
    );
    if (formattedWork.length === 0 || hasIncompleteWork) {
      notify('Please fill in all required work experience and former supervisor fields', 'danger');
      return;
    }

    // Bo qua dong chung chi hoan toan trong; neu co ten hoac anh thi yeu cau day du ca hai
    const nonEmptyCerts = certificates.filter((c) => c.name.trim() || c.imageUrl);
    if (nonEmptyCerts.some((c) => !c.name.trim() || !c.imageUrl)) {
      notify('Each certificate must include both a name and an uploaded photo', 'danger');
      return;
    }

    const formattedCerts = nonEmptyCerts.map((c) => ({
      name: c.name.trim(),
      imageUrl: c.imageUrl,
    }));

    setSubmittingApplication(true);
    try {
      const res = await api.post('/api/student/become-instructor', {
        occupation: occupation.trim(),
        introduction: introduction.trim(),
        address: address.trim(),
        workExperience: formattedWork,
        certificates: formattedCerts,
      });
      setInstructorApp({
        isApproved: false,
        occupation: res.application?.occupation || occupation.trim(),
        introduction: res.application?.introduction || introduction.trim(),
        workExperience: res.application?.workExperience || formattedWork,
        certificates: res.application?.certificates || formattedCerts,
      });
      notify(res.message);
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setSubmittingApplication(false);
    }
  };

  const avatarSrc = currentUser?.pfpImg || '/media/avatar/09.jpg';
  const isApprovedInstructor = currentUser?.role === 'instructor';
  const roleLabel = isApprovedInstructor ? 'Approved Instructor' : 'Student Account';
  const educatorStatusLabel = isApprovedInstructor ? 'Approved' : instructorApp ? 'Pending' : 'Eligible';
  const safeWebsiteUrl = normalizeExternalUrl(website);

  // Tinh ty le hoan thien ho so dua tren du lieu that cua hoc vien
  const profileChecks = useMemo(
    () => [
      { label: 'Full Name & Email', done: Boolean(name.trim() && email.trim()) },
      { label: 'Custom Profile Photo', done: Boolean(currentUser?.pfpImg) },
      { label: 'Phone Number', done: Boolean(phonenumber.trim()) },
      { label: 'Location / Address', done: Boolean(address.trim()) },
      { label: 'Portfolio / Website', done: Boolean(website.trim()) },
      { label: 'Learning Bio', done: Boolean(bio.trim()) },
    ],
    [name, email, currentUser?.pfpImg, phonenumber, address, website, bio]
  );
  const completedCount = profileChecks.filter((c) => c.done).length;
  const completionPct = Math.round((completedCount / profileChecks.length) * 100);

  const passwordLongEnough = newPassword.length >= 6;
  const passwordMatches = Boolean(newPassword) && newPassword === confirmPassword;

  return (
    <WorkspaceLayout
      variant="student"
      title="Profile & Settings"
      subtitle="Manage your CourseHub identity, profile photo, security credentials, and instructor status."
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleAvatarChange}
        style={{ display: 'none' }}
      />

      {loading ? (
        <div className="ch-card ch-card--pad" style={{ textAlign: 'center', padding: 56, color: 'var(--ink-muted)' }}>
          Loading profile settings...
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {/* Khu vuc banner ho so toi mau sac net chuan Udemy */}
          <section className="ch-profile-banner">
            <div className="ch-profile-banner__identity">
              <div className="ch-profile-avatar-wrap">
                <img
                  src={avatarSrc}
                  alt={name || 'Profile avatar'}
                  className="ch-profile-avatar-img"
                />
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload new profile photo"
                  aria-label="Upload new profile photo"
                  className="ch-profile-avatar-trigger"
                >
                  <FaCamera size={12} />
                </button>
              </div>

              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <h2 style={{ color: '#ffffff', fontSize: '1.5rem', fontWeight: 800, margin: 0, lineHeight: 1.2 }}>
                    {name || 'CourseHub Learner'}
                  </h2>
                  <span
                    className="ch-badge"
                    style={{
                      background: isApprovedInstructor ? '#eceb98' : '#a435f0',
                      color: isApprovedInstructor ? '#1c1d1f' : '#ffffff',
                    }}
                  >
                    {roleLabel}
                  </span>
                  {!isApprovedInstructor && instructorApp && (
                    <span className="ch-badge" style={{ background: 'rgba(236, 235, 152, 0.2)', color: '#eceb98' }}>
                      <FaClock size={10} /> Instructor Review Pending
                    </span>
                  )}
                </div>

                <div className="ch-profile-banner__meta">
                  {email && (
                    <span>
                      <FaEnvelope size={11} style={{ color: '#c084fc' }} /> {email}
                    </span>
                  )}
                  {address.trim() && (
                    <span>
                      <FaMapMarkerAlt size={11} style={{ color: '#c084fc' }} /> {address.trim()}
                    </span>
                  )}
                  {phonenumber.trim() && (
                    <span>
                      <FaPhoneAlt size={11} style={{ color: '#c084fc' }} /> {phonenumber.trim()}
                    </span>
                  )}
                  {safeWebsiteUrl && (
                    <a href={safeWebsiteUrl} target="_blank" rel="noreferrer">
                      <FaGlobe size={11} style={{ color: '#c084fc' }} /> {website.trim()}
                    </a>
                  )}
                </div>

                {bio.trim() ? (
                  <p style={{ margin: '10px 0 0', color: '#c4c9cf', fontSize: '0.86rem', maxWidth: 640, lineHeight: 1.5 }}>
                    {bio.trim()}
                  </p>
                ) : (
                  <p style={{ margin: '10px 0 0', color: '#9ca3af', fontSize: '0.84rem' }}>
                    Add a short learning bio below to personalize your CourseHub profile.
                  </p>
                )}
              </div>
            </div>

            <div className="ch-profile-stats">
              <div className="ch-profile-stat">
                <div className="ch-profile-stat__label">
                  <FaFire size={11} style={{ color: '#eceb98' }} /> Current Streak
                </div>
                <div className="ch-profile-stat__val">{streak?.currentStreak ?? 0}d</div>
              </div>
              <div className="ch-profile-stat">
                <div className="ch-profile-stat__label">
                  <FaTrophy size={11} style={{ color: '#c084fc' }} /> Best Streak
                </div>
                <div className="ch-profile-stat__val">{streak?.longestStreak ?? 0}d</div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('teach')}
                className="ch-profile-stat"
                style={{ cursor: 'pointer', transition: 'border-color 0.15s ease' }}
              >
                <div className="ch-profile-stat__label">
                  <FaUserTie size={11} style={{ color: '#eceb98' }} /> Educator Role
                </div>
                <div
                  className="ch-profile-stat__val"
                  style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  {educatorStatusLabel} <FaArrowRight size={11} style={{ color: '#c084fc' }} />
                </div>
              </button>
            </div>
          </section>

          {/* Thanh tab ngang gach chan chuan Udemy */}
          <div className="ch-udemy-tabs" style={{ marginBottom: 0 }}>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`ch-udemy-tab ${activeTab === 'profile' ? 'ch-udemy-tab--active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <FaUserEdit size={14} /> Profile & Photo
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className={`ch-udemy-tab ${activeTab === 'security' ? 'ch-udemy-tab--active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <FaLock size={13} /> Account Security
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('teach')}
              className={`ch-udemy-tab ${activeTab === 'teach' ? 'ch-udemy-tab--active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <FaChalkboardTeacher size={14} /> Teach on CourseHub
              {isApprovedInstructor ? (
                <span className="ch-badge ch-badge--success" style={{ padding: '2px 7px', fontSize: '0.68rem' }}>
                  Approved
                </span>
              ) : instructorApp ? (
                <span className="ch-badge ch-badge--amber" style={{ padding: '2px 7px', fontSize: '0.68rem' }}>
                  Pending
                </span>
              ) : null}
            </button>
          </div>

          {/* Tab 1: Thong tin ca nhan & Khung anh dai dien */}
          {activeTab === 'profile' && (
            <div className="ch-profile-grid">
              <form onSubmit={handleSaveProfile} className="ch-profile-panel">
                <div className="ch-profile-panel__head">
                  <div>
                    <div className="ch-profile-panel__eyebrow">Account Identity</div>
                    <h3 style={{ fontSize: '1.14rem', fontWeight: 800 }}>Personal Information</h3>
                  </div>
                  <span className="ch-badge ch-badge--neutral">{completionPct}% Complete</span>
                </div>

                <div className="ch-profile-panel__body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div className="ch-grid-2">
                    <div className="ch-field">
                      <label className="ch-label">Full Name</label>
                      <input
                        className="ch-input"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        required
                      />
                    </div>
                    <div className="ch-field">
                      <label className="ch-label">Email Address</label>
                      <input
                        className="ch-input"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                      />
                    </div>
                  </div>

                  <div className="ch-grid-2">
                    <div className="ch-field">
                      <label className="ch-label">Phone Number</label>
                      <input
                        className="ch-input"
                        value={phonenumber}
                        onChange={(e) => setPhonenumber(e.target.value)}
                        placeholder="+84 90..."
                      />
                    </div>
                    <div className="ch-field">
                      <label className="ch-label">Location / Address</label>
                      <input
                        className="ch-input"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Ho Chi Minh City, Vietnam"
                      />
                    </div>
                  </div>

                  <div className="ch-field">
                    <label className="ch-label">Website / Portfolio URL</label>
                    <input
                      className="ch-input"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://github.com/yourhandle"
                    />
                  </div>

                  <div className="ch-field">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label className="ch-label">Learning Bio</label>
                      <span style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>{bio.length} chars</span>
                    </div>
                    <textarea
                      className="ch-textarea"
                      rows={4}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Share your career goals, current tech stack, or topics you are learning..."
                    />
                  </div>
                </div>

                <div className="ch-profile-panel__foot">
                  <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                    Changes apply across your learning profile and course reviews.
                  </span>
                  <button type="submit" disabled={savingProfile} className="ch-btn ch-btn--dark">
                    {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
                  </button>
                </div>
              </form>

              {/* Cot phai: Studio anh dai dien kieu Udemy & Thanh hoan thien ho so */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div className="ch-profile-panel">
                  <div className="ch-profile-panel__head">
                    <div>
                      <div className="ch-profile-panel__eyebrow">Profile Photo</div>
                      <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>Image Preview</h3>
                    </div>
                  </div>
                  <div className="ch-profile-panel__body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div
                      style={{
                        border: '1px solid var(--border)',
                        background: '#f7f9fa',
                        padding: 18,
                        borderRadius: 4,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <img
                        src={avatarSrc}
                        alt={name || 'Avatar preview'}
                        style={{
                          width: 152,
                          height: 152,
                          objectFit: 'cover',
                          borderRadius: 4,
                          border: '1px solid #1c1d1f',
                        }}
                      />
                    </div>
                    <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                      Clear square photo recommended. Supported formats: JPG, PNG, WEBP, or GIF up to 5MB.
                    </p>
                    <button
                      type="button"
                      disabled={uploadingAvatar}
                      onClick={() => fileInputRef.current?.click()}
                      className="ch-btn ch-btn--outline"
                      style={{ width: '100%' }}
                    >
                      <FaCamera size={12} /> {uploadingAvatar ? 'Uploading Photo...' : 'Upload New Photo'}
                    </button>
                  </div>
                </div>

                <div className="ch-profile-panel">
                  <div className="ch-profile-panel__head">
                    <div>
                      <div className="ch-profile-panel__eyebrow">Readiness</div>
                      <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>Profile Completeness</h3>
                    </div>
                    <strong style={{ fontSize: '0.96rem', color: 'var(--teal-dark)' }}>{completionPct}%</strong>
                  </div>
                  <div className="ch-profile-panel__body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div className="ch-progress">
                      <div className="ch-progress__bar" style={{ width: `${completionPct}%` }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {profileChecks.map((item) => (
                        <div
                          key={item.label}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            fontSize: '0.82rem',
                            color: item.done ? 'var(--ink)' : 'var(--ink-muted)',
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: item.done ? 600 : 500 }}>
                            <span
                              style={{
                                width: 18,
                                height: 18,
                                borderRadius: 4,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: item.done ? '#1c1d1f' : '#e4e8eb',
                                color: item.done ? '#ffffff' : 'transparent',
                              }}
                            >
                              <FaCheck size={9} />
                            </span>
                            {item.label}
                          </span>
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: item.done ? 'var(--success)' : 'var(--ink-muted)' }}>
                            {item.done ? 'Done' : 'Missing'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Bao mat tai khoan & Doi mat khau */}
          {activeTab === 'security' && (
            <div className="ch-profile-grid">
              <form onSubmit={handleChangePassword} className="ch-profile-panel">
                <div className="ch-profile-panel__head">
                  <div>
                    <div className="ch-profile-panel__eyebrow">Credentials</div>
                    <h3 style={{ fontSize: '1.14rem', fontWeight: 800 }}>Update Account Password</h3>
                  </div>
                  <span className="ch-badge ch-badge--teal">
                    <FaShieldAlt size={11} /> Protected Session
                  </span>
                </div>

                <div className="ch-profile-panel__body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div className="ch-field">
                    <label className="ch-label">Current Password</label>
                    <input
                      className="ch-input"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter your current password"
                      required
                    />
                  </div>

                  <div className="ch-grid-2">
                    <div className="ch-field">
                      <label className="ch-label">New Password</label>
                      <input
                        className="ch-input"
                        type="password"
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        required
                      />
                    </div>
                    <div className="ch-field">
                      <label className="ch-label">Confirm New Password</label>
                      <input
                        className="ch-input"
                        type="password"
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter new password"
                        required
                      />
                    </div>
                  </div>

                  {/* Chi bao dieu kien mat khau ngang gon */}
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <span className={`ch-badge ${passwordLongEnough ? 'ch-badge--success' : 'ch-badge--neutral'}`}>
                      <FaCheck size={9} /> At least 6 characters
                    </span>
                    <span className={`ch-badge ${passwordMatches ? 'ch-badge--success' : 'ch-badge--neutral'}`}>
                      <FaCheck size={9} /> Confirmation matches
                    </span>
                  </div>
                </div>

                <div className="ch-profile-panel__foot">
                  <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                    Your active login token refreshes automatically after updating.
                  </span>
                  <button type="submit" disabled={savingPassword} className="ch-btn ch-btn--dark">
                    <FaLock size={12} /> {savingPassword ? 'Updating Password...' : 'Update Password'}
                  </button>
                </div>
              </form>

              <div className="ch-profile-panel">
                <div className="ch-profile-panel__head">
                  <div>
                    <div className="ch-profile-panel__eyebrow">Security Overview</div>
                    <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>Account Protection</h3>
                  </div>
                </div>
                <div className="ch-profile-panel__body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div className="ch-profile-subcard">
                    <div style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink-muted)' }}>
                      Sign-In Email
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', wordBreak: 'break-all' }}>{email || 'Not set'}</div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('profile')}
                      className="ch-btn ch-btn--sm ch-btn--outline"
                      style={{ alignSelf: 'flex-start' }}
                    >
                      Edit Email in Profile
                    </button>
                  </div>

                  <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
                    <strong style={{ display: 'block', color: 'var(--ink)', marginBottom: 6 }}>How password updates work:</strong>
                    <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <li>Current password is verified against your hashed credentials before any change.</li>
                      <li>A fresh JWT session token is issued immediately so your current tab stays signed in.</li>
                      <li>Previous tokens signed before the password change are invalidated for safety.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Dang ky tro thanh giang vien hoac mo Educator Studio */}
          {activeTab === 'teach' && (
            <div className="ch-profile-panel">
              <div className="ch-profile-panel__head">
                <div>
                  <div className="ch-profile-panel__eyebrow">Instructor Program</div>
                  <h3 style={{ fontSize: '1.14rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <FaUserTie size={15} style={{ color: 'var(--teal)' }} /> Teach on CourseHub
                  </h3>
                </div>
                {isApprovedInstructor ? (
                  <span className="ch-badge ch-badge--success">
                    <FaCheckCircle /> Approved Instructor
                  </span>
                ) : instructorApp ? (
                  <span className="ch-badge ch-badge--amber">
                    <FaClock /> Pending Admin Review
                  </span>
                ) : (
                  <span className="ch-badge ch-badge--teal">Open for Applications</span>
                )}
              </div>

              <div className="ch-profile-panel__body">
                {isApprovedInstructor ? (
                  <div
                    style={{
                      background: '#1c1d1f',
                      color: '#ffffff',
                      borderRadius: 4,
                      padding: 26,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 20,
                      flexWrap: 'wrap',
                      borderLeft: '4px solid #a435f0',
                    }}
                  >
                    <div style={{ maxWidth: 620 }}>
                      <span className="ch-badge" style={{ background: '#eceb98', color: '#1c1d1f', marginBottom: 10 }}>
                        Verified Educator Access
                      </span>
                      <h4 style={{ color: '#ffffff', fontSize: '1.25rem', fontWeight: 800, margin: '0 0 8px' }}>
                        Your account is approved to publish courses on CourseHub
                      </h4>
                      <p style={{ margin: 0, color: '#d1d7dc', fontSize: '0.9rem', lineHeight: 1.55 }}>
                        Switch directly to Educator Studio to build curriculums, upload lecture videos, create quizzes, and monitor student enrollments and earnings.
                      </p>
                    </div>
                    <Link to="/instructor/dashboard" className="ch-btn ch-btn--primary ch-btn--lg">
                      <FaChalkboardTeacher /> Open Educator Studio
                    </Link>
                  </div>
                ) : instructorApp ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    <div
                      style={{
                        padding: 18,
                        borderRadius: 4,
                        background: '#fffbeb',
                        border: '1px solid #f5d061',
                        borderLeft: '4px solid #b4690e',
                      }}
                    >
                      <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#1c1d1f', marginBottom: 6 }}>
                        Your instructor application is currently under Admin review
                      </div>
                      <div className="ch-grid-2" style={{ gap: 12, marginTop: 10 }}>
                        <div style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                          <strong style={{ color: 'var(--ink)' }}>Specialty / Occupation:</strong> {instructorApp.occupation}
                        </div>
                        <div style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                          <strong style={{ color: 'var(--ink)' }}>Submitted Sections:</strong>{' '}
                          {(instructorApp.workExperience || []).length} work record(s), {(instructorApp.certificates || []).length} certificate(s)
                        </div>
                      </div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', marginTop: 8 }}>
                        <strong style={{ color: 'var(--ink)' }}>Teaching Introduction:</strong> {instructorApp.introduction}
                      </div>
                    </div>

                    {(instructorApp.workExperience || []).length > 0 && (
                      <div>
                        <h4 style={{ fontSize: '0.96rem', fontWeight: 800, marginBottom: 12, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <FaBriefcase style={{ color: 'var(--teal)' }} /> Submitted Work Experience ({instructorApp.workExperience.length})
                        </h4>
                        <div className="ch-grid-2" style={{ gap: 14 }}>
                          {instructorApp.workExperience.map((exp, idx) => (
                            <div key={idx} className="ch-profile-subcard">
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                                <strong style={{ fontSize: '0.94rem', color: 'var(--ink)' }}>{exp.position}</strong>
                                <span className="ch-badge ch-badge--neutral">
                                  {exp.startDate} - {exp.endDate || 'Present'}
                                </span>
                              </div>
                              <div style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--teal-dark)' }}>
                                {exp.organization}
                              </div>
                              <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', borderTop: '1px solid var(--border)', paddingTop: 8 }}>
                                Reference Supervisor: <strong>{exp.supervisor?.name}</strong> ({exp.supervisor?.contact})
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {(instructorApp.certificates || []).length > 0 && (
                      <div>
                        <h4 style={{ fontSize: '0.96rem', fontWeight: 800, marginBottom: 12, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <FaCertificate style={{ color: 'var(--coral)' }} /> Uploaded Certificates ({instructorApp.certificates.length})
                        </h4>
                        <div className="ch-grid-3" style={{ gap: 14 }}>
                          {instructorApp.certificates.map((cert, idx) => (
                            <a
                              key={idx}
                              href={cert.imageUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="ch-card ch-card--hover"
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 12,
                                padding: 10,
                                borderRadius: 4,
                              }}
                            >
                              <img
                                src={cert.imageUrl}
                                alt={cert.name}
                                style={{ width: 64, height: 48, objectFit: 'cover', borderRadius: 4, border: '1px solid var(--border)' }}
                              />
                              <div style={{ minWidth: 0, flex: 1 }}>
                                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--ink)' }}>{cert.name}</div>
                                <div style={{ fontSize: '0.74rem', color: 'var(--teal-dark)', display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                                  Open photo <FaExternalLinkAlt size={9} />
                                </div>
                              </div>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleBecomeInstructor} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {/* 3 buoc ngang dinh huong ho so giang vien */}
                    <div className="ch-profile-steps">
                      <div className="ch-profile-step">
                        <span className="ch-profile-step__num">1</span>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: '0.84rem' }}>Teaching Focus</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>Specialty & course goals</div>
                        </div>
                      </div>
                      <div className="ch-profile-step">
                        <span className="ch-profile-step__num">2</span>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: '0.84rem' }}>Work History</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>Roles & former supervisor</div>
                        </div>
                      </div>
                      <div className="ch-profile-step">
                        <span className="ch-profile-step__num">3</span>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: '0.84rem' }}>Credentials</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>Optional certificate proof</div>
                        </div>
                      </div>
                    </div>

                    <div className="ch-grid-2">
                      <div className="ch-field">
                        <label className="ch-label">Current Occupation / Specialty</label>
                        <input
                          className="ch-input"
                          value={occupation}
                          onChange={(e) => setOccupation(e.target.value)}
                          placeholder="e.g. Senior Full-Stack Engineer"
                          required
                        />
                      </div>
                      <div className="ch-field">
                        <label className="ch-label">Current City / Address</label>
                        <input
                          className="ch-input"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="e.g. Ho Chi Minh City, Vietnam"
                        />
                      </div>
                    </div>

                    <div className="ch-field">
                      <label className="ch-label">Teaching Introduction</label>
                      <textarea
                        className="ch-textarea"
                        rows={3}
                        value={introduction}
                        onChange={(e) => setIntroduction(e.target.value)}
                        placeholder="Describe your teaching approach and the topics you plan to publish on CourseHub..."
                        required
                      />
                    </div>

                    {/* Phan khai bao kinh nghiem lam viec va cap tren cu de xac minh */}
                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 18 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '0.96rem', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <FaBriefcase style={{ color: 'var(--teal)' }} /> Work Experience & Reference Supervisor
                        </strong>
                        {workExperience.length < 10 && (
                          <button
                            type="button"
                            onClick={() => setWorkExperience((prev) => [...prev, createEmptyExperience()])}
                            className="ch-btn ch-btn--sm ch-btn--outline"
                          >
                            <FaPlus size={10} /> Add Experience
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {workExperience.map((exp, idx) => (
                          <div key={exp.id} className="ch-profile-subcard">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--ink)' }}>
                                Experience #{idx + 1}
                              </span>
                              {workExperience.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => setWorkExperience((prev) => prev.filter((item) => item.id !== exp.id))}
                                  className="ch-btn ch-btn--sm ch-btn--danger-soft"
                                >
                                  <FaTrash size={10} /> Remove
                                </button>
                              )}
                            </div>

                            <div className="ch-grid-2">
                              <div className="ch-field">
                                <label className="ch-label">Organization / Company</label>
                                <input
                                  className="ch-input"
                                  value={exp.organization}
                                  onChange={(e) => updateExperienceField(exp.id, 'organization', e.target.value)}
                                  placeholder="e.g. FPT Software"
                                  required
                                />
                              </div>
                              <div className="ch-field">
                                <label className="ch-label">Position / Title</label>
                                <input
                                  className="ch-input"
                                  value={exp.position}
                                  onChange={(e) => updateExperienceField(exp.id, 'position', e.target.value)}
                                  placeholder="e.g. Tech Lead"
                                  required
                                />
                              </div>
                            </div>

                            <div className="ch-grid-2">
                              <div className="ch-field">
                                <label className="ch-label">Start Date</label>
                                <input
                                  className="ch-input"
                                  value={exp.startDate}
                                  onChange={(e) => updateExperienceField(exp.id, 'startDate', e.target.value)}
                                  placeholder="e.g. 03/2021"
                                  required
                                />
                              </div>
                              <div className="ch-field">
                                <label className="ch-label">End Date (or Present)</label>
                                <input
                                  className="ch-input"
                                  value={exp.endDate}
                                  onChange={(e) => updateExperienceField(exp.id, 'endDate', e.target.value)}
                                  placeholder="e.g. Present or 12/2024"
                                />
                              </div>
                            </div>

                            <div className="ch-grid-2">
                              <div className="ch-field">
                                <label className="ch-label">Former Supervisor Name</label>
                                <input
                                  className="ch-input"
                                  value={exp.supervisorName}
                                  onChange={(e) => updateExperienceField(exp.id, 'supervisorName', e.target.value)}
                                  placeholder="e.g. Tran Quoc Minh"
                                  required
                                />
                              </div>
                              <div className="ch-field">
                                <label className="ch-label">Supervisor Contact (Email / Phone)</label>
                                <input
                                  className="ch-input"
                                  value={exp.supervisorContact}
                                  onChange={(e) => updateExperienceField(exp.id, 'supervisorContact', e.target.value)}
                                  placeholder="e.g. manager@company.com / 0909..."
                                  required
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Phan khai bao chung chi va tai len anh chup chung chi */}
                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 18 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '0.96rem', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <FaCertificate style={{ color: 'var(--coral)' }} /> Certificates & Photo Proof
                        </strong>
                        {certificates.length < 10 && (
                          <button
                            type="button"
                            onClick={() => setCertificates((prev) => [...prev, createEmptyCertificate()])}
                            className="ch-btn ch-btn--sm ch-btn--outline"
                          >
                            <FaPlus size={10} /> Add Certificate
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {certificates.map((cert, idx) => (
                          <div key={cert.id} className="ch-profile-subcard">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--ink)' }}>
                                Certificate #{idx + 1}
                              </span>
                              {certificates.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => setCertificates((prev) => prev.filter((item) => item.id !== cert.id))}
                                  className="ch-btn ch-btn--sm ch-btn--danger-soft"
                                >
                                  <FaTrash size={10} /> Remove
                                </button>
                              )}
                            </div>

                            <div className="ch-grid-2" style={{ alignItems: 'end' }}>
                              <div className="ch-field">
                                <label className="ch-label">Certificate Name</label>
                                <input
                                  className="ch-input"
                                  value={cert.name}
                                  onChange={(e) => updateCertificateName(cert.id, e.target.value)}
                                  placeholder="e.g. AWS Certified Solutions Architect"
                                />
                              </div>
                              <div className="ch-field">
                                <label className="ch-label">Certificate Photo (JPG/PNG/WEBP, max 5MB)</label>
                                <label
                                  className="ch-btn ch-btn--sm ch-btn--outline"
                                  style={{ cursor: cert.uploading ? 'wait' : 'pointer', justifyContent: 'center', height: 41 }}
                                >
                                  <FaUpload size={11} />{' '}
                                  {cert.uploading
                                    ? 'Uploading...'
                                    : cert.imageUrl
                                      ? 'Replace Certificate Photo'
                                      : 'Upload Certificate Photo'}
                                  <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    disabled={cert.uploading}
                                    onChange={(e) => handleCertificateUpload(cert.id, e)}
                                    style={{ display: 'none' }}
                                  />
                                </label>
                              </div>
                            </div>

                            {cert.imageUrl && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <img
                                  src={cert.imageUrl}
                                  alt={cert.name || 'Certificate preview'}
                                  style={{
                                    width: 84,
                                    height: 58,
                                    objectFit: 'cover',
                                    borderRadius: 4,
                                    border: '1px solid #1c1d1f',
                                  }}
                                />
                                <a
                                  href={cert.imageUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  style={{ fontSize: '0.82rem', color: 'var(--teal-dark)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                                >
                                  View uploaded certificate photo <FaExternalLinkAlt size={10} />
                                </a>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div
                      style={{
                        borderTop: '1px solid var(--border)',
                        paddingTop: 18,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        flexWrap: 'wrap',
                      }}
                    >
                      <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                        Applications are verified by CourseHub Administrators before granting Educator Studio access.
                      </span>
                      <button
                        type="submit"
                        disabled={submittingApplication || certificates.some((c) => c.uploading)}
                        className="ch-btn ch-btn--primary"
                      >
                        {submittingApplication ? 'Submitting Application...' : 'Submit Instructor Application'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </WorkspaceLayout>
  );
}
