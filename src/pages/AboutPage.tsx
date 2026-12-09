import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Button, Card, CardBody } from '../design-system';
import { useRouter } from '../router/Router';
import './Pages.css';

export const AboutPage: React.FC = () => {
  const { navigate } = useRouter();

  return (
    <>
      <section className="page-hero">
        <div className="by-container">
          <div className="page-hero__split">
            <div className="by-stack" style={{ ['--by-stack-gap' as string]: '16px' }}>
              <h1 className="by-type-h1" style={{ maxWidth: '20ch' }}>
                Learning built around what you are capable of becoming.
              </h1>
              <p className="by-type-body-lg by-text-muted" style={{ margin: 0, maxWidth: '54ch' }}>
                BEYORI is a free digital learning and skills development platform designed for
                university students, young people, and working professionals who want practical,
                structured progress without financial barriers.
              </p>
            </div>

            <div className="page-hero__media">
              <img
                src="/images/about-hero.png"
                alt="Diverse university learners collaborating together around a laptop"
                className="page-hero__photo"
                loading="eager"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="by-section">
        <div className="by-container by-stack" style={{ ['--by-stack-gap' as string]: '32px' }}>
          <div className="by-grid">
            <Card className="by-col-span-4 by-md-col-span-4 by-lg-col-span-4" padding="md">
              <CardBody>
                <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
                  <span className="by-type-eyebrow by-text-muted">01 / Open Access</span>
                  <h2 className="by-type-h3">Free to explore and join</h2>
                  <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                    Core courses and learning paths are open without tuition fees so curiosity and
                    commitment determine how far you go.
                  </p>
                </div>
              </CardBody>
            </Card>

            <Card className="by-col-span-4 by-md-col-span-4 by-lg-col-span-4" padding="md">
              <CardBody>
                <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
                  <span className="by-type-eyebrow by-text-muted">02 / Learner Control</span>
                  <h2 className="by-type-h3">Guided, never rigid</h2>
                  <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                    Follow an organised learning path or pick individual courses independently.
                    Enrolling in a path never forces enrolment in every course inside it.
                  </p>
                </div>
              </CardBody>
            </Card>

            <Card className="by-col-span-4 by-md-col-span-8 by-lg-col-span-4" padding="md">
              <CardBody>
                <div className="by-stack" style={{ ['--by-stack-gap' as string]: '10px' }}>
                  <span className="by-type-eyebrow by-text-muted">03 / Practical Focus</span>
                  <h2 className="by-type-h3">Built for real work</h2>
                  <p className="by-type-small by-text-muted" style={{ margin: 0 }}>
                    Structured lessons, clear progress tracking, and certificates where offered
                    keep learning focused on usable skills.
                  </p>
                </div>
              </CardBody>
            </Card>
          </div>

          <div className="by-cluster">
            <Button variant="secondary" size="lg" onClick={() => navigate('/paths')}>
              Browse Learning Paths
            </Button>
            <Button
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight size={17} strokeWidth={1.75} />}
              onClick={() => navigate('/courses')}
            >
              Explore Learning
            </Button>
          </div>
        </div>
      </section>
    </>
  );
};
