import {
  LegalPageLayout,
  type LegalSection,
} from '../components/LegalPageLayout';

const sections: LegalSection[] = [
  {
    title: 'Introduction',
    body: (
      <p>
        These Terms and Conditions govern the use of
        the QUBINEX Technologies website. They describe
        the conditions applicable to website visitors,
        service inquiries and application submissions.
        Separate written agreements govern specific
        commercial projects and paid services.
      </p>
    ),
  },

  {
    title: 'Our Services',
    body: (
      <>
        <p>
          QUBINEX Technologies provides software
          engineering and technology-related services,
          including:
        </p>

        <ul className="list-disc pl-5 space-y-2">
          <li>Custom software development.</li>
          <li>Web and mobile application development.</li>
          <li>SaaS and digital product development.</li>
          <li>API development and integration.</li>
          <li>UI/UX design and frontend engineering.</li>
          <li>Cloud deployment and maintenance.</li>
          <li>AI and automation solutions.</li>
          <li>Software testing and technical consultation.</li>
        </ul>
      </>
    ),
  },

  {
    title: 'Website Usage',
    body: (
      <p>
        Users must use this website lawfully and provide
        accurate information when submitting inquiries,
        quotations or applications. Users must not
        interfere with website functionality, security
        mechanisms or access restrictions.
      </p>
    ),
  },

  {
    title: 'Quotations and Project Requirements',
    body: (
      <>
        <p>
          Quotations, budget ranges, timelines and service
          descriptions available on the website are
          intended for preliminary discussion and planning.
        </p>

        <p>
          Submission of a quotation request does not
          constitute a binding project agreement.
          Final pricing, project scope, delivery milestones
          and technical requirements will be agreed
          separately in writing before project commencement.
        </p>
      </>
    ),
  },

  {
    title: 'Payments, Cancellation and Refunds',
    body: (
      <p>
        Project charges, payment schedules, applicable
        taxes, cancellation conditions and refund
        arrangements will be defined in the relevant
        quotation, proposal or written client agreement,
        subject to applicable law.
      </p>
    ),
  },

  {
    title: 'Project Delivery and Maintenance',
    body: (
      <p>
        Project delivery schedules, responsibilities,
        acceptance criteria, maintenance periods and
        technical support arrangements will be defined
        in the applicable service agreement. Changes to
        agreed requirements may affect pricing and
        delivery schedules and will be addressed
        through the project agreement.
      </p>
    ),
  },

  {
    title: 'Intellectual Property',
    body: (
      <>
        <p>
          The QUBINEX Technologies brand, logo, original
          website content and related materials are
          protected by applicable intellectual property rights.
        </p>

        <p>
          Ownership and licensing of client project
          deliverables, source code, third-party components
          and pre-existing technologies will be determined
          by the relevant written project agreement.
        </p>
      </>
    ),
  },

  {
    title: 'Confidentiality',
    body: (
      <p>
        Clients and website users should not submit
        confidential or proprietary information without
        appropriate authorization. Project-specific
        confidentiality obligations may be established
        through a separate agreement or non-disclosure
        agreement (NDA).
      </p>
    ),
  },

  {
    title: 'Career and Internship Applications',
    body: (
      <>
        <p>
          Applicants must provide accurate information
          and submit documents they are authorized to share.
        </p>

        <ul className="list-disc pl-5 space-y-2">
          <li>
            Email verification does not guarantee
            application selection.
          </li>
          <li>
            Application confirmation does not constitute
            an employment offer.
          </li>
          <li>
            Recruitment decisions are subject to the
            applicable selection process.
          </li>
          <li>
            Employment and internship conditions will
            be communicated separately in writing.
          </li>
        </ul>
      </>
    ),
  },

  {
    title: 'Prohibited Activities',
    body: (
      <ul className="list-disc pl-5 space-y-2">
        <li>Attempting unauthorized access to website systems.</li>
        <li>Submitting malicious, fraudulent or harmful files.</li>
        <li>Impersonating another person or organization.</li>
        <li>Misusing OTP and authentication functionality.</li>
        <li>Disrupting website availability or performance.</li>
        <li>Using website services for unlawful activities.</li>
        <li>Attempting to obtain confidential information without authorization.</li>
      </ul>
    ),
  },

  {
    title: 'Third-Party Services',
    body: (
      <p>
        The website may integrate third-party hosting,
        database, media storage and communication services.
        External platforms and their services may be
        subject to separate terms and privacy policies.
      </p>
    ),
  },

  {
    title: 'Privacy and Data Protection',
    body: (
      <p>
        Information submitted through our website is
        handled as described in our{' '}
        <a
          href="/privacy-policy"
          className="text-light-primary hover:underline"
        >
          Privacy Policy
        </a>
        . Please review that policy before submitting
        personal information or supporting documents.
      </p>
    ),
  },

  {
    title: 'Website Availability',
    body: (
      <p>
        We may modify, maintain or temporarily suspend
        website features when necessary for security,
        maintenance or business operations. Continuous
        availability of the public website is not guaranteed.
      </p>
    ),
  },

  {
    title: 'Limitation of Liability',
    body: (
      <p>
        General website information does not guarantee
        any specific project result. Responsibilities,
        warranties and remedies for commercial services
        will be governed by the relevant written agreement
        and applicable law. Nothing in these terms excludes
        rights or liabilities that cannot lawfully be excluded.
      </p>
    ),
  },

  {
    title: 'Applicable Law',
    body: (
      <p>
        Use of this website is subject to applicable
        Indian law, without limiting mandatory rights
        that may apply to website visitors. Project-specific
        governing law and dispute resolution arrangements
        may be defined in separate written agreements.
      </p>
    ),
  },

  {
    title: 'Changes to These Terms',
    body: (
      <p>
        QUBINEX Technologies may update these Terms and
        Conditions to reflect changes in services,
        website functionality or applicable requirements.
        The latest version will be published on this page.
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

export function TermsAndConditionsPage() {
  return (
    <LegalPageLayout
      title="Terms & Conditions"
      description="Understand the terms governing the use of our website, service inquiries and business engagements."
      sections={sections}
      relatedLink={{
        href: '/privacy-policy',
        label: 'Read our Privacy Policy',
      }}
    />
  );
}