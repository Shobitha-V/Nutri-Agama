import ContactForm from './contactForm';
import './contactForm.css';

export const metadata = {
  title: 'Contact Us · Nuti-Agma',
  description: 'Get in touch with the Nuti-Agma support team.',
};

const quickActions = [
  {
    icon: 'ti-message-circle',
    label: 'Live chat',
    sub: 'Fastest response',
    color: 'maroon',
  },
  {
    icon: 'ti-phone',
    label: 'Call us',
    sub: '1800-XXX-XXXX',
    color: 'green',
  },
  {
    icon: 'ti-mail',
    label: 'Email',
    sub: 'Reply in 24 hrs',
    color: 'green',
  },
  {
    icon: 'ti-brand-whatsapp',
    label: 'WhatsApp',
    sub: 'Chat with us',
    color: 'maroon',
  },
];

const offices = [
  {
    icon: 'ti-map-pin',
    title: 'Our Location',
    lines: ['Siri Nutrimill', 'Gullahatti Kaval, Thataguppe Post', 'Harohalli Taluk, Bengaluru South District', 'Ramanagara – 562112'],
  },
  {
    icon: 'ti-clock',
    title: 'Support Hours',
    lines: ['Mon – Sat: 8:00 AM – 10:00 PM', 'Sunday: 9:00 AM – 8:00 PM'],
  },
  {
    icon: 'ti-mail',
    title: 'Email Us',
    lines: ['support@nutiagma.com', 'partnerships@nutiagma.com'],
  },
];
export default function ContactPage() {
  return (
    <main className="page">
      <div className="bgBlobMaroon" aria-hidden="true" />
      <div className="bgBlobGreen" aria-hidden="true" />

      <div className="shell">
        {/* Hero */}
        <section className="hero">
          <span className="heroTag">We&apos;d love to hear from you</span>
          <h1 className="heroTitle">
            Get in <span className="heroTitleAccent">touch</span> with Nuti-Agma
          </h1>
          <p className="heroSub">
            Questions about your order, or a meal plan?
            Our team replies fast — usually within a few minutes during
            support hours.
          </p>
        </section>

        {/* Support banner */}
        <section className="supportBanner">
          <div className="supportIconWrap">
            <i className="ti ti-headset" />
          </div>
          <div>
            <div className="supportTitle">We&apos;re here to help</div>
            <div className="supportSub">
              <span className="statusDot" />
              Support online · Replies in ~5 min
            </div>
          </div>
        </section>

        {/* Quick actions */}
        <section className="quickGrid">
          {quickActions.map((action) => (
            <button key={action.label} className="quickCard" type="button">
              <div
                className={`quickIconWrap ${
                  action.color === 'green' ? 'iconGreen' : 'iconMaroon'
                }`}
              >
                <i className={`ti ${action.icon}`} />
              </div>
              <div className="quickLabel">{action.label}</div>
              <div className="quickSub">{action.sub}</div>
            </button>
          ))}
        </section>

        {/* Main content: form + info */}
        <section className="contentGrid">
          {/* Form card */}
          <div className="formCard">
            <h2 className="formTitle">Send us a message</h2>
            <p className="formSub">
              Fill out the form below and our team will get back to you as
              soon as possible.
            </p>
            <ContactForm />
          </div>

          {/* Info column */}
          <div className="infoCol">
            {offices.map((office) => (
              <div key={office.title} className="infoCard">
                <div className="infoIconWrap">
                  <i className={`ti ${office.icon}`} />
                </div>
                <div>
                  <div className="infoTitle">{office.title}</div>
                  {office.lines.map((line) => (
                    <div key={line} className="infoLine">
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="mapCard">
              
                <a href="https://www.google.com/maps/search/?api=1&query=Gullahatti+Kaval,+Thataguppe+Post,+Harohalli+Taluk,+Ramanagara,+Karnataka+562112"
                target="_blank"
                rel="noopener noreferrer"
                className="mapLink"
              >
                <iframe
                  title="Siri Nutrimill Location"
                  src="https://maps.google.com/maps?q=Gullahatti+Kaval,+Thataguppe+Post,+Harohalli+Taluk,+Ramanagara,+Karnataka+562112&output=embed&z=14"
                  width="100%"
                  height="100%"
                  style={{ border: 0, pointerEvents: 'none' }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <div className="mapOverlay">
                  <i className="ti ti-map-pin" />
                  <span>Open in Google Maps</span>
                </div>
              </a>
            </div>


          </div>
        </section>
      </div>
    </main>
  );
}