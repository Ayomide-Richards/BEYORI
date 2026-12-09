import React, { useState } from 'react';
import { Award, CheckCircle2, Download, Eye, Lock } from 'lucide-react';
import {
  Badge,
  BeyoriLogo,
  Button,
  Card,
  CardBody,
  EmptyState,
  Modal,
  useToast,
} from '../../design-system';
import { ACHIEVEMENT_DEFINITIONS } from '../../types/account';
import type { CertificateRecord } from '../../types/account';
import { useLearning } from '../../context/LearningContext';
import { formatDisplayDate } from '../../utils/learningMetrics';
import { useRouter } from '../../router/Router';

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function downloadBrandedCertificateSvg(cert: CertificateRecord): void {
  const safeName = escapeXml(cert.learnerName);
  const safeCourse = escapeXml(cert.courseTitle);
  const safeDate = escapeXml(formatDisplayDate(cert.issuedAt));
  const safeRef = escapeXml(cert.referenceCode);

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 790" width="1120" height="790">
  <rect width="1120" height="790" fill="#F7F7F2" />
  <rect x="28" y="28" width="1064" height="734" rx="16" fill="#FFFFFF" stroke="#151D1A" stroke-width="3" />
  <rect x="28" y="28" width="1064" height="16" fill="#D8F36A" />

  <!-- BEYORI Geometric Mark -->
  <g transform="translate(88 92)">
    <rect width="52" height="52" rx="11" fill="#151D1A" />
    <g transform="translate(5.2 5.2) scale(0.866)">
      <path d="M8 6H15V42H8C6.895 42 6 41.105 6 40V8C6 6.895 6.895 6 8 6Z" fill="#F7F7F2" />
      <path d="M18 6H28C32.418 6 36 9.582 36 14C36 18.418 32.418 22 28 22H18V16.5H27.5C28.881 16.5 30 15.381 30 14C30 12.619 28.881 11.5 27.5 11.5H18V6Z" fill="#D8F36A" />
      <path d="M18 25H33.5C38.194 25 42 28.806 42 33.5C42 38.194 38.194 42 33.5 42H18V36.5H33C34.657 36.5 36 35.157 36 33.5C36 31.843 34.657 30.5 33 30.5H18V25Z" fill="#F7F7F2" />
    </g>
    <text x="70" y="34" fill="#151D1A" font-family="Space Grotesk, sans-serif" font-size="30" font-weight="700" letter-spacing="2">BEYORI</text>
    <text x="70" y="54" fill="#647067" font-family="Inter, sans-serif" font-size="13" font-weight="500">Become more. Go further.</text>
  </g>

  <text x="88" y="220" fill="#647067" font-family="Space Grotesk, sans-serif" font-size="15" font-weight="600" letter-spacing="3">CERTIFICATE OF COMPLETION</text>
  <text x="88" y="272" fill="#151D1A" font-family="Inter, sans-serif" font-size="20">This recognises that</text>
  <text x="88" y="344" fill="#151D1A" font-family="Space Grotesk, sans-serif" font-size="52" font-weight="700">${safeName}</text>
  <line x1="88" y1="370" x2="640" y2="370" stroke="#D8F36A" stroke-width="6" />

  <text x="88" y="424" fill="#647067" font-family="Inter, sans-serif" font-size="20">has successfully completed all required modules of</text>
  <text x="88" y="476" fill="#151D1A" font-family="Space Grotesk, sans-serif" font-size="32" font-weight="700">${safeCourse}</text>

  <line x1="88" y1="590" x2="1032" y2="590" stroke="#D9DED7" stroke-width="1.5" />

  <text x="88" y="634" fill="#647067" font-family="Inter, sans-serif" font-size="14">DATE COMPLETED</text>
  <text x="88" y="664" fill="#151D1A" font-family="Space Grotesk, sans-serif" font-size="20" font-weight="600">${safeDate}</text>

  <text x="480" y="634" fill="#647067" font-family="Inter, sans-serif" font-size="14">CERTIFICATE REFERENCE</text>
  <text x="480" y="664" fill="#151D1A" font-family="monospace" font-size="20" font-weight="600">${safeRef}</text>

  <text x="88" y="722" fill="#647067" font-family="Inter, sans-serif" font-size="13">Issued by BEYORI Digital Learning Platform · Prototype completion record</text>
</svg>`;

  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `BEYORI-Certificate-${cert.courseSlug}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const AchievementsPage: React.FC = () => {
  const { navigate } = useRouter();
  const { pushToast } = useToast();
  const { certificates, achievements } = useLearning();

  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(null);

  const unlockedMap = new Map(achievements.map((a) => [a.id, a]));

  const handleDownload = (cert: CertificateRecord) => {
    downloadBrandedCertificateSvg(cert);
    pushToast({
      title: 'Certificate downloaded',
      message: `Saved branded BEYORI certificate (${cert.referenceCode}).`,
      tone: 'success',
    });
  };

  return (
    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '36px' }}>
      <div className="by-stack" style={{ ['--by-stack-gap' as string]: '6px' }}>
        <h2 className="by-type-h1">Achievements &amp; certificates</h2>
        <p className="by-type-body by-text-muted" style={{ margin: 0, maxWidth: '64ch' }}>
          Certificates are issued automatically when you complete eligible courses. Milestones
          unlock strictly as you reach each learning goal.
        </p>
      </div>

      {/* Certificates Section */}
      <section className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
        <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
          <h2 className="by-type-h2">Earned certificates</h2>
          <Badge variant="neutral">
            {certificates.length} {certificates.length === 1 ? 'certificate' : 'certificates'}
          </Badge>
        </div>

        {certificates.length > 0 ? (
          <div className="by-grid">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                className="by-col-span-4 by-md-col-span-8 by-lg-col-span-6"
              >
                <Card padding="md" style={{ height: '100%' }}>
                  <CardBody>
                    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '14px' }}>
                      <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                        <Badge variant="lime" icon={<Award size={13} strokeWidth={2} />}>
                          Completion Certificate
                        </Badge>
                        <code
                          className="by-type-caption by-text-muted"
                          style={{ fontFamily: 'var(--by-font-mono)' }}
                        >
                          {cert.referenceCode}
                        </code>
                      </div>

                      <h3 className="by-type-h3">{cert.courseTitle}</h3>

                      <div className="by-stack" style={{ ['--by-stack-gap' as string]: '4px' }}>
                        <span className="by-type-small">
                          Awarded to <strong>{cert.learnerName}</strong>
                        </span>
                        <span className="by-type-caption by-text-muted">
                          Completed on {formatDisplayDate(cert.issuedAt)}
                        </span>
                      </div>

                      <div className="by-cluster" style={{ paddingTop: 6 }}>
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<Eye size={15} strokeWidth={1.75} />}
                          onClick={() => setSelectedCert(cert)}
                        >
                          View Certificate
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={<Download size={15} strokeWidth={1.75} />}
                          onClick={() => handleDownload(cert)}
                        >
                          Download
                        </Button>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Award size={24} strokeWidth={1.75} />}
            title="No certificates earned yet"
            description="Complete all modules in a certificate-eligible course to unlock your branded BEYORI certificate of completion."
            primaryAction={
              <Button variant="primary" size="sm" onClick={() => navigate('/app/discover')}>
                Explore Eligible Courses
              </Button>
            }
          />
        )}
      </section>

      <hr className="by-divider" />

      {/* Achievements / Milestones Section */}
      <section className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
        <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
          <div>
            <h2 className="by-type-h2">Learning milestones</h2>
            <p className="by-type-small by-text-muted" style={{ margin: '4px 0 0' }}>
              {achievements.length} of {ACHIEVEMENT_DEFINITIONS.length} milestones unlocked.
            </p>
          </div>
        </div>

        <div className="by-grid">
          {ACHIEVEMENT_DEFINITIONS.map((def) => {
            const unlock = unlockedMap.get(def.id);
            const isUnlocked = Boolean(unlock);

            return (
              <div
                key={def.id}
                className="by-col-span-4 by-md-col-span-4 by-lg-col-span-4"
              >
                <Card
                  variant={isUnlocked ? 'default' : 'subtle'}
                  padding="md"
                  style={{ height: '100%' }}
                >
                  <CardBody>
                    <div className="by-stack" style={{ ['--by-stack-gap' as string]: '12px' }}>
                      <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
                        {isUnlocked ? (
                          <Badge
                            variant="success"
                            icon={<CheckCircle2 size={13} strokeWidth={2} />}
                          >
                            Unlocked
                          </Badge>
                        ) : (
                          <Badge variant="neutral" icon={<Lock size={12} strokeWidth={2} />}>
                            Locked
                          </Badge>
                        )}
                        <span className="by-type-caption by-text-muted">
                          {isUnlocked && unlock
                            ? formatDisplayDate(unlock.unlockedAt)
                            : def.criteriaLabel}
                        </span>
                      </div>

                      <h3 className="by-type-h4">{def.title}</h3>
                      <p
                        className={`by-type-small ${
                          isUnlocked ? 'by-text-muted' : 'by-text-muted-on-mist'
                        }`}
                        style={{ margin: 0 }}
                      >
                        {def.description}
                      </p>
                    </div>
                  </CardBody>
                </Card>
              </div>
            );
          })}
        </div>
      </section>

      {/* Branded Certificate Preview Modal */}
      <Modal
        open={Boolean(selectedCert)}
        onClose={() => setSelectedCert(null)}
        title="BEYORI Certificate of Completion"
        size="lg"
        footer={
          selectedCert && (
            <>
              <Button variant="secondary" onClick={() => setSelectedCert(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                leftIcon={<Download size={16} strokeWidth={1.75} />}
                onClick={() => handleDownload(selectedCert)}
              >
                Download Certificate
              </Button>
            </>
          )
        }
      >
        {selectedCert && (
          <div className="cert-preview">
            <div className="cert-preview__accent-bar" aria-hidden="true" />
            <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
              <BeyoriLogo variant="primary-dark" size="sm" showTagline />
              <Badge variant="forest">Verified Completion</Badge>
            </div>

            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '8px' }}>
              <span className="by-type-eyebrow by-text-muted">Certificate of Completion</span>
              <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                This certifies that
              </p>
              <p className="by-type-h1" style={{ margin: 0 }}>
                {selectedCert.learnerName}
              </p>
              <p className="by-type-small by-text-muted" style={{ margin: '8px 0 0' }}>
                has successfully completed all required modules in
              </p>
              <p className="by-type-h2" style={{ margin: 0 }}>
                {selectedCert.courseTitle}
              </p>
            </div>

            <hr className="by-divider" />

            <div className="by-cluster" style={{ justifyContent: 'space-between' }}>
              <div className="by-stack" style={{ ['--by-stack-gap' as string]: '2px' }}>
                <span className="by-type-caption by-text-muted">Date Completed</span>
                <strong className="by-type-small">
                  {formatDisplayDate(selectedCert.issuedAt)}
                </strong>
              </div>
              <div className="by-stack" style={{ ['--by-stack-gap' as string]: '2px' }}>
                <span className="by-type-caption by-text-muted">Certificate Reference</span>
                <code
                  className="by-type-small"
                  style={{ fontFamily: 'var(--by-font-mono)', fontWeight: 600 }}
                >
                  {selectedCert.referenceCode}
                </code>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
