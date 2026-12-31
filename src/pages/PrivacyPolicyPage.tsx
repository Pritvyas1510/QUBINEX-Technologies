import {
  LegalPageLayout,
  type LegalSection,
} from '../components/LegalPageLayout';

const sections: LegalSection[] = [
  {
    title: 'Introduction',
    body: (
      <p>
        QUBINEX Technologies is a software engineering
        business based in Ahmedabad, Gujarat, India.
        This Privacy Policy describes how we collect,
        use, store and handle personal information
        submitted through our website.
      </p>
    ),
  },

  {
    title: 'Information We Collect',
    body: (
      <>
        <p>
          We may collect information that you voluntarily
          provide when using our website and submitting
          inquiries or applications.
        </p>

        <ul className="list-disc pl-5 space-y-2">
          <li>Full name and email address.</li>
          <li>Phone number and company information.</li>
          <li>Country and preferred project currency.</li>
          <li>Project requirements, budget and timeline.</li>
          <li>Contact and consultation messages.</li>
          <li>Professional profile and portfolio links.</li>
          <li>Resumes, photographs and signatures.</li>
          <li>Email verification and session information.</li>
          <li>Technical information used to operate and secure the website.</li>
        </ul>

        <p>
          Please do not submit passwords, payment card
          details or unnecessary identification documents
          through our public forms.
        </p>
      </>
    ),
  },

  {
    title: 'How We Use Your Information',
    body: (
      <ul className="list-disc pl-5 space-y-2">
        <li>Responding to inquiries and consultation requests.</li>
        <li>Preparing and reviewing project quotations.</li>
        <li>Evaluating career and internship applications.</li>
        <li>Sending verification codes and confirmation emails.</li>
        <li>Communicating about requested services.</li>
        <li>Maintaining website functionality and security.</li>
        <li>Preventing misuse and unauthorized activities.</li>
      </ul>
    ),
  },

  {
    title: 'Career and Internship Applications',
    body: (
      <>
        <p>
          When you apply for a career or internship
          opportunity, we may receive your personal
          details, professional information, resume,
          photograph, signature and supporting documents.
        </p>

        <p>
          This information is used for application
          verification, candidate evaluation, recruitment
          communication and related administrative purposes.
        </p>

        <p>
          Submitting an application does not guarantee
          selection, employment or an internship opportunity.
        </p>
      </>
    ),
  },

  {
    title: 'Email Communication',
    body: (
      <p>
        We use email communications to send OTP
        verification codes, application confirmations,
        quotation acknowledgements, consultation responses
        and other messages related to requests submitted
        through our website.
      </p>
    ),
  },

  {
    title: 'Third-Party Service Providers',
    body: (
      <>
        <p>
          Our website uses third-party infrastructure
          and technology providers to support its operations.
        </p>

        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Cloudflare:</strong> Website hosting,
            network delivery and security.
          </li>

          <li>
            <strong>MongoDB Atlas:</strong> Application
            database and record storage.
          </li>

          <li>
            <strong>Cloudinary:</strong> Media and document
            storage and delivery.
          </li>

          <li>
            <strong>Google Gmail API:</strong> Transactional
            email and verification messages.
          </li>
        </ul>

        <p>
          These providers may process information necessary
          to deliver their services, including in locations
          outside India. Information may also be disclosed
          when required by applicable law.
        </p>
      </>
    ),
  },

  {
    title: 'Cookies and Session Management',
    body: (
      <p>
        Our website uses session and security mechanisms
        to support authentication, administrator access
        and website security. Technical information may
        also be processed to maintain service availability
        and prevent unauthorized activities.
      </p>
    ),
  },

  {
    title: 'Data Security',
    body: (
      <>
        <p>
          We use HTTPS encryption and implement security
          measures intended to protect information during
          transmission and website operations.
        </p>

        <p>
          However, no internet-based system or electronic
          storage method can guarantee absolute security.
          Users are encouraged to submit only information
          necessary for their requested service or application.
        </p>
      </>
    ),
  },

  {
    title: 'Data Retention and Deletion',
    body: (
      <p>
        Information may be retained while it is necessary
        to respond to requests, evaluate applications,
        maintain business relationships or satisfy applicable
        legal, security and administrative requirements.
        You may contact us to request deletion or additional
        information about data retention.
      </p>
    ),
  },

  {
    title: 'Your Privacy Rights',
    body: (
      <>
        <p>
          Subject to applicable law, you may contact us to
          exercise relevant privacy rights, including:
        </p>

        <ul className="list-disc pl-5 space-y-2">
          <li>Requesting access to your personal information.</li>
          <li>Requesting correction of inaccurate information.</li>
          <li>Requesting deletion of personal information.</li>
          <li>Withdrawing consent where processing relies on consent.</li>
          <li>Raising concerns regarding information processing.</li>
        </ul>

        <p>
          Requests may be subject to identity verification
          and applicable record-keeping requirements.
        </p>
      </>
    ),
  },

  {
    title: 'External Websites',
    body: (
      <p>
        Our website may contain links to external websites,
        professional platforms, repositories and other
        third-party services. Their privacy practices are
        governed by their respective policies.
      </p>
    ),
  },

  {
    title: 'Changes to This Privacy Policy',
    body: (
      <p>
        We may update this Privacy Policy to reflect changes
        in our website, business operations, technology
        or applicable requirements. The latest version
        will be available on this page.
      </p>
    ),
  },

  {
    title: 'Contact Information',
    body: (
      <div className="space-y-2">
        <p className="font-semibold text-light-on-surface">
          QUBINEX Technologies
        </p>

        <p>Ahmedabad, Gujarat, India</p>

        <p>
          Email:{' '}
          <a
            href="mailto:qubinextechnologies@gmail.com"
            className="text-light-primary hover:underline break-all"
          >
            qubinextechnologies@gmail.com
          </a>
        </p>

        <p>
          Website:{' '}
          <a
            href="https://www.qubinextechnologies.com"
            className="text-light-primary hover:underline break-all"
          >
            www.qubinextechnologies.com
          </a>
        </p>
      </div>
    ),
  },
];

export function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      description="Learn how QUBINEX Technologies handles personal information submitted through our website."
      sections={sections}
      relatedLink={{
        href: '/terms-and-conditions',
        label: 'Read our Terms & Conditions',
      }}
    />
  );
}